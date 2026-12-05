"""Business rules: shipping and stock."""

SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


def calc_shipping(subtotal: int) -> int:
    return 0 if subtotal >= SHIPPING_THRESHOLD else SHIPPING_FEE


def calc_total(subtotal: int) -> int:
    return subtotal + calc_shipping(subtotal)
