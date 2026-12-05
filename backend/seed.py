"""Reset DB to seed data."""
import os
from pathlib import Path

from sqlalchemy import delete

from backend.app.db import ENGINE, init_db, load_seed, metadata, order_lines, orders, products


def main():
    db_path = os.environ.get("TO_DB_PATH", "data/shop.db")
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    metadata.create_all(ENGINE)
    with ENGINE.begin() as conn:
        conn.execute(delete(order_lines))
        conn.execute(delete(orders))
        conn.execute(delete(products))
        load_seed(conn)
    print("Database reset to seed data.")


if __name__ == "__main__":
    main()
