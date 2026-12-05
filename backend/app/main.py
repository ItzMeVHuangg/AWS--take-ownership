import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy import and_, delete, func, select, update

from .db import ENGINE, init_db, order_lines, orders, products
from .rules import SHIPPING_FEE, SHIPPING_THRESHOLD, calc_shipping

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_PATH = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
IMAGES_PATH = Path(__file__).parent.parent.parent / "seed" / "images"


@app.on_event("startup")
def startup():
    # Ensure data directory exists
    db_path = os.environ.get("TO_DB_PATH", "data/shop.db")
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    init_db()


app.mount("/images", StaticFiles(directory=str(IMAGES_PATH)), name="images")


# ── Meta ──────────────────────────────────────────────────────────────────────

@app.get("/api/meta")
def get_meta():
    with open(SEED_PATH, encoding="utf-8") as f:
        data = json.load(f)
    return {
        "categories": data["categories"],
        "grades": data["grades"],
        "statuses": [
            {"code": "New", "name": "Mới"},
            {"code": "Shipping", "name": "Đang giao"},
            {"code": "Completed", "name": "Hoàn tất"},
            {"code": "Cancelled", "name": "Đã huỷ"},
        ],
    }


# ── Products ──────────────────────────────────────────────────────────────────

@app.get("/api/products")
def list_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    min_battery: Optional[int] = None,
    sort: Optional[str] = None,
):
    with ENGINE.connect() as conn:
        rows = conn.execute(select(products)).mappings().all()

    result = [dict(r) for r in rows]

    # Case-insensitive search with Python casefold (handles Vietnamese)
    if q:
        q_cf = q.casefold()
        result = [p for p in result if q_cf in p["name"].casefold()]

    if category:
        result = [p for p in result if p["category"] == category]

    if grade:
        result = [p for p in result if p["grade"] == grade]

    if min_battery is not None:
        result = [
            p for p in result
            if p["category"] != "phu-kien" and p["battery"] is not None and p["battery"] >= min_battery
        ]

    # Sort
    if sort == "price_asc":
        result.sort(key=lambda p: p["price"])
    elif sort == "price_desc":
        result.sort(key=lambda p: p["price"], reverse=True)
    elif sort == "battery_desc":
        result.sort(key=lambda p: (p["battery"] is None, -(p["battery"] or 0)))
    elif sort == "battery_asc":
        result.sort(key=lambda p: (p["battery"] is None, p["battery"] or 0))

    return result


@app.get("/api/products/{product_id}")
def get_product(product_id: str):
    with ENGINE.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).mappings().first()
    if row is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return dict(row)


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


@app.post("/api/products", status_code=201)
def create_product(body: ProductIn):
    # Determine new id
    with ENGINE.connect() as conn:
        rows = conn.execute(select(products.c.id)).scalars().all()
    nums = []
    for rid in rows:
        m = re.match(r"d(\d+)", rid)
        if m:
            nums.append(int(m.group(1)))
    next_num = max(nums, default=10) + 1
    new_id = f"d{next_num:02d}"

    data = body.model_dump()
    data["id"] = new_id
    with ENGINE.begin() as conn:
        conn.execute(products.insert().values(**data))
    return {**data}


@app.put("/api/products/{product_id}")
def update_product(product_id: str, body: ProductIn):
    with ENGINE.begin() as conn:
        result = conn.execute(
            update(products).where(products.c.id == product_id).values(**body.model_dump())
        )
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return {**body.model_dump(), "id": product_id}


@app.delete("/api/products/{product_id}", status_code=204)
def delete_product(product_id: str):
    with ENGINE.begin() as conn:
        result = conn.execute(delete(products).where(products.c.id == product_id))
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")


@app.get("/api/images")
def list_images():
    files = sorted(IMAGES_PATH.glob("*.jpg")) + sorted(IMAGES_PATH.glob("*.png"))
    return [f"images/{f.name}" for f in files]


# ── Cart / Quote ──────────────────────────────────────────────────────────────

class CartItem(BaseModel):
    product_id: str
    quantity: int


class CartQuoteIn(BaseModel):
    items: list[CartItem]


@app.post("/api/cart/quote")
def cart_quote(body: CartQuoteIn):
    problems = []
    lines = []
    subtotal = 0

    # Merge duplicate product_ids
    merged: dict[str, int] = {}
    for item in body.items:
        merged[item.product_id] = merged.get(item.product_id, 0) + item.quantity

    with ENGINE.connect() as conn:
        for pid, qty in merged.items():
            row = conn.execute(select(products).where(products.c.id == pid)).mappings().first()
            if row is None:
                problems.append(f"Sản phẩm {pid} không tồn tại")
                continue
            p = dict(row)
            if p["stock"] == 0:
                problems.append(f"{p['name']} đã hết hàng")
                continue
            if qty > p["stock"]:
                problems.append(f"{p['name']}: chỉ còn {p['stock']} máy")
                qty = p["stock"]
            line_total = p["price"] * qty
            subtotal += line_total
            lines.append({
                "product_id": pid,
                "product_name": p["name"],
                "quantity": qty,
                "unit_price": p["price"],
                "line_total": line_total,
            })

    shipping_fee = calc_shipping(subtotal)
    return {
        "lines": lines,
        "subtotal": subtotal,
        "shipping_fee": shipping_fee,
        "total": subtotal + shipping_fee,
        "problems": problems,
    }


# ── Orders ────────────────────────────────────────────────────────────────────

PHONE_RE = re.compile(r"^0\d{9}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class CustomerIn(BaseModel):
    name: str
    phone: str
    email: str
    address: str

    @field_validator("name", "phone", "email", "address", mode="before")
    @classmethod
    def not_blank(cls, v):
        if not str(v).strip():
            raise ValueError("Trường này là bắt buộc")
        return str(v).strip()

    @field_validator("phone")
    @classmethod
    def phone_format(cls, v):
        if not PHONE_RE.match(v):
            raise ValueError("Số điện thoại phải có đúng 10 chữ số và bắt đầu bằng 0")
        return v

    @field_validator("email")
    @classmethod
    def email_format(cls, v):
        if not EMAIL_RE.match(v):
            raise ValueError("Email không hợp lệ")
        return v


class OrderIn(BaseModel):
    customer: CustomerIn
    items: list[CartItem]


@app.post("/api/orders", status_code=201)
def place_order(body: OrderIn):
    if not body.items:
        raise HTTPException(status_code=422, detail="Giỏ hàng trống")

    # Merge duplicate product_ids
    merged: dict[str, int] = {}
    for item in body.items:
        merged[item.product_id] = merged.get(item.product_id, 0) + item.quantity

    with ENGINE.begin() as conn:
        lines_data = []
        subtotal = 0

        for pid, qty in merged.items():
            row = conn.execute(
                select(products).where(products.c.id == pid)
            ).mappings().first()
            if row is None:
                raise HTTPException(status_code=409, detail=f"Sản phẩm {pid} không tồn tại")
            p = dict(row)
            if p["stock"] == 0:
                raise HTTPException(status_code=409, detail=f"{p['name']} đã hết hàng")
            if qty < 1:
                raise HTTPException(status_code=422, detail="Số lượng phải ít nhất là 1")
            if qty > p["stock"]:
                raise HTTPException(
                    status_code=409,
                    detail=f"{p['name']}: chỉ còn {p['stock']} máy",
                )
            subtotal += p["price"] * qty
            lines_data.append({
                "product_id": pid,
                "product_name": p["name"],
                "quantity": qty,
                "unit_price": p["price"],
            })

        shipping_fee = calc_shipping(subtotal)
        total = subtotal + shipping_fee
        now = datetime.now(timezone.utc)
        date_str = now.strftime("%y%m%d")

        # Insert order
        result = conn.execute(
            orders.insert().values(
                code="PLACEHOLDER",
                customer_name=body.customer.name,
                phone=body.customer.phone,
                email=body.customer.email,
                address=body.customer.address,
                subtotal=subtotal,
                shipping_fee=shipping_fee,
                total=total,
                status="New",
                created_at=now.isoformat(),
            )
        )
        order_id = result.inserted_primary_key[0]
        code = f"TO-{date_str}-{order_id:04d}"
        conn.execute(update(orders).where(orders.c.id == order_id).values(code=code))

        # Insert order lines and lower stock
        for line in lines_data:
            conn.execute(order_lines.insert().values(order_id=order_id, **line))
            conn.execute(
                update(products)
                .where(products.c.id == line["product_id"])
                .values(stock=products.c.stock - line["quantity"])
            )

    return {"code": code, "total": total, "order_id": order_id}


@app.get("/api/orders/lookup")
def lookup_orders(phone: str = ""):
    if not phone:
        return []
    with ENGINE.connect() as conn:
        rows = conn.execute(
            select(orders).where(orders.c.phone == phone).order_by(orders.c.id.desc())
        ).mappings().all()
    return [dict(r) for r in rows]


# ── Admin ─────────────────────────────────────────────────────────────────────

@app.get("/api/admin/orders")
def admin_list_orders():
    with ENGINE.connect() as conn:
        rows = conn.execute(select(orders).order_by(orders.c.id.desc())).mappings().all()
    return [dict(r) for r in rows]


class StatusIn(BaseModel):
    status: str


@app.patch("/api/admin/orders/{order_id}/status")
def update_order_status(order_id: int, body: StatusIn):
    valid = {"New", "Shipping", "Completed", "Cancelled"}
    if body.status not in valid:
        raise HTTPException(status_code=422, detail="Trạng thái không hợp lệ")

    with ENGINE.begin() as conn:
        order = conn.execute(select(orders).where(orders.c.id == order_id)).mappings().first()
        if order is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")

        # Restore stock when moving to Cancelled
        if body.status == "Cancelled" and order["status"] != "Cancelled":
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == order_id)
            ).mappings().all()
            for line in lines:
                conn.execute(
                    update(products)
                    .where(products.c.id == line["product_id"])
                    .values(stock=products.c.stock + line["quantity"])
                )

        conn.execute(update(orders).where(orders.c.id == order_id).values(status=body.status))

    return {"ok": True}


@app.get("/api/admin/overview")
def admin_overview():
    with ENGINE.connect() as conn:
        # Revenue: sum of non-cancelled orders total
        rev_row = conn.execute(
            select(func.coalesce(func.sum(orders.c.total), 0)).where(
                orders.c.status != "Cancelled"
            )
        ).scalar()
        order_count = conn.execute(select(func.count()).select_from(orders)).scalar()
        low_stock_rows = conn.execute(
            select(products).where(products.c.stock <= 3).order_by(products.c.stock)
        ).mappings().all()

    return {
        "revenue": rev_row,
        "order_count": order_count,
        "low_stock": [dict(r) for r in low_stock_rows],
    }
