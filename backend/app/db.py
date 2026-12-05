import json
import os
from pathlib import Path

from sqlalchemy import (
    Column,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    select,
)

DB_PATH = os.environ.get("TO_DB_PATH", "data/shop.db")
ENGINE = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})
metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=False),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", Text, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)

SEED_PATH = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"


def load_seed(conn):
    with open(SEED_PATH, encoding="utf-8") as f:
        data = json.load(f)
    rows = []
    for p in data["products"]:
        rows.append({
            "id": p["id"],
            "name": p["name"],
            "category": p["category"],
            "grade": p["grade"],
            "battery": p.get("battery"),
            "price": p["price"],
            "stock": p["stock"],
            "description": p.get("description"),
            "image": p.get("image"),
        })
    conn.execute(products.insert(), rows)
    conn.commit()


def init_db():
    metadata.create_all(ENGINE)
    with ENGINE.connect() as conn:
        row = conn.execute(select(products).limit(1)).first()
        if row is None:
            load_seed(conn)
