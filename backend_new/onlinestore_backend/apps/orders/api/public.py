from __future__ import annotations

import asyncio
from decimal import Decimal
from typing import List

from django.db import transaction
from ninja import Router, Schema
from pydantic import Field

from onlinestore_backend.apps.orders.models import Order, OrderItem, OrderStatus
from onlinestore_backend.apps.products.models import Product, ProductStatus
from onlinestore_backend.integrations.tg import send_order_notification

router = Router(tags=["Orders"])


class OrderItemInSchema(Schema):
    product_id: int
    quantity: int = Field(1, ge=1, le=10_000)


class OrderInSchema(Schema):
    name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=5, max_length=32)
    email: str = Field("", max_length=254)
    comment: str = Field("", max_length=2000)
    items: List[OrderItemInSchema]


class OrderItemOutSchema(Schema):
    title: str
    unit_price: float
    quantity: int
    total: float


class OrderOutSchema(Schema):
    id: int
    status: str
    total_price: float
    items: List[OrderItemOutSchema]


@router.post(
    "/",
    response={200: OrderOutSchema, 400: dict},
    description="Создать заказ. Цена и итог пересчитываются на сервере.",
)
def create_order(request, payload: OrderInSchema):
    if not payload.items:
        return 400, {"detail": "Корзина пуста"}

    product_ids = [i.product_id for i in payload.items]
    products_by_id = {
        p.id: p
        for p in Product.objects.filter(id__in=product_ids, status=ProductStatus.ACTIVE)
    }

    missing = [pid for pid in product_ids if pid not in products_by_id]
    if missing:
        return 400, {"detail": f"Товары недоступны: {missing}"}

    with transaction.atomic():
        order = Order.objects.create(
            name=payload.name.strip(),
            phone=payload.phone.strip(),
            email=payload.email.strip(),
            comment=payload.comment.strip(),
            status=OrderStatus.NEW,
        )

        total = Decimal("0")
        items_out: list[OrderItem] = []
        for item in payload.items:
            product = products_by_id[item.product_id]
            unit_price = product.retail_price
            # Если есть оптовая цена и клиент заказал не меньше минимального количества.
            if (
                product.wholesale_price is not None
                and item.quantity >= product.wholesale_min_qty
            ):
                unit_price = product.wholesale_price
            order_item = OrderItem.objects.create(
                order=order,
                product=product,
                title=product.title,
                unit_price=unit_price,
                quantity=item.quantity,
            )
            total += unit_price * item.quantity
            items_out.append(order_item)

        order.total_price = total
        order.save(update_fields=["total_price", "modified_at"])

    # Уведомление в телеграм — в фоне, не ломаем ответ API если упадёт.
    try:
        asyncio.run(send_order_notification(order))
    except Exception:  # noqa: BLE001
        pass

    return 200, {
        "id": order.id,
        "status": order.status,
        "total_price": float(order.total_price),
        "items": [
            {
                "title": it.title,
                "unit_price": float(it.unit_price),
                "quantity": it.quantity,
                "total": float(it.unit_price * it.quantity),
            }
            for it in items_out
        ],
    }
