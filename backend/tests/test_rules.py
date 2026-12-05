"""Tests for shipping rules, stock enforcement, and order placement."""
import os
import pytest
from pathlib import Path
from fastapi.testclient import TestClient


@pytest.fixture()
def client(tmp_path):
    db = str(tmp_path / "test.db")
    os.environ["TO_DB_PATH"] = db
    # Re-import app so it picks up new DB_PATH
    import importlib
    import backend.app.db as db_mod
    import backend.app.main as main_mod

    db_mod.DB_PATH = db
    db_mod.ENGINE = __import__("sqlalchemy").create_engine(
        f"sqlite:///{db}", connect_args={"check_same_thread": False}
    )
    db_mod.metadata.create_all(db_mod.ENGINE)

    # Reload main to rebind ENGINE references
    importlib.reload(main_mod)
    from backend.app.main import app
    db_mod.init_db()

    return TestClient(app)


def test_shipping_below_threshold(client):
    r = client.post("/api/cart/quote", json={"items": [{"product_id": "d09", "quantity": 1}]})
    assert r.status_code == 200
    data = r.json()
    # d09 price=190000, 1 unit => subtotal=190000 < 500000 => ship=30000
    assert data["subtotal"] == 190000
    assert data["shipping_fee"] == 30000
    assert data["total"] == 220000


def test_shipping_at_threshold(client):
    # d09 price=190000, 3 units => 570000 >= 500000 => ship=0
    r = client.post("/api/cart/quote", json={"items": [{"product_id": "d09", "quantity": 3}]})
    assert r.status_code == 200
    data = r.json()
    assert data["subtotal"] == 570000
    assert data["shipping_fee"] == 0


def test_shipping_exact_threshold(client):
    # Need subtotal = exactly 500000
    # d09=190000; not easy to hit 500000 exactly with seed products
    # Use rules directly
    from backend.app.rules import calc_shipping
    assert calc_shipping(499_999) == 30_000
    assert calc_shipping(500_000) == 0
    assert calc_shipping(500_001) == 0


def test_order_lowers_stock(client):
    # Get initial stock of d09
    r = client.get("/api/products/d09")
    initial_stock = r.json()["stock"]  # 30

    # Place order for 2
    r = client.post("/api/orders", json={
        "customer": {"name": "Test", "phone": "0901234567", "email": "t@t.com", "address": "HN"},
        "items": [{"product_id": "d09", "quantity": 2}],
    })
    assert r.status_code == 201

    r2 = client.get("/api/products/d09")
    assert r2.json()["stock"] == initial_stock - 2


def test_quantity_above_stock_refused(client):
    # d04 iPhone 13 Pro has stock=3
    r = client.post("/api/orders", json={
        "customer": {"name": "Test", "phone": "0901234567", "email": "t@t.com", "address": "HN"},
        "items": [{"product_id": "d04", "quantity": 4}],
    })
    assert r.status_code == 409


def test_sold_out_refused(client):
    # d03 Dell XPS 13 has stock=0
    r = client.post("/api/orders", json={
        "customer": {"name": "Test", "phone": "0901234567", "email": "t@t.com", "address": "HN"},
        "items": [{"product_id": "d03", "quantity": 1}],
    })
    assert r.status_code == 409


def test_missing_checkout_field_no_order(client):
    r = client.post("/api/orders", json={
        "customer": {"name": "", "phone": "0901234567", "email": "t@t.com", "address": "HN"},
        "items": [{"product_id": "d09", "quantity": 1}],
    })
    assert r.status_code == 422
    # Verify no order was created
    orders = client.get("/api/admin/orders").json()
    assert len(orders) == 0


def test_cancel_restores_stock(client):
    r0 = client.get("/api/products/d09")
    initial = r0.json()["stock"]

    # Place order
    r = client.post("/api/orders", json={
        "customer": {"name": "Test", "phone": "0901234567", "email": "t@t.com", "address": "HN"},
        "items": [{"product_id": "d09", "quantity": 2}],
    })
    assert r.status_code == 201
    order_id = r.json()["order_id"]

    # Cancel
    r2 = client.patch(f"/api/admin/orders/{order_id}/status", json={"status": "Cancelled"})
    assert r2.status_code == 200

    # Stock restored
    r3 = client.get("/api/products/d09")
    assert r3.json()["stock"] == initial
