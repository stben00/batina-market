from __future__ import annotations

from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models

from onlinestore_backend.apps.products.models import Product


class OrderStatus(models.TextChoices):
    NEW = "new", "Новый"
    PROCESSING = "processing", "В обработке"
    SHIPPED = "shipped", "Отправлен"
    DELIVERED = "delivered", "Доставлен"
    CANCELED = "canceled", "Отменён"


class Order(models.Model):
    class Meta:
        verbose_name = "Заказ"
        verbose_name_plural = "Заказы"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["status", "-created_at"])]

    name = models.CharField(verbose_name="Имя клиента", max_length=120)
    phone = models.CharField(verbose_name="Телефон", max_length=32)
    email = models.EmailField(verbose_name="E-mail", blank=True, default="")
    comment = models.TextField(verbose_name="Комментарий", blank=True, default="")

    status = models.CharField(
        verbose_name="Статус",
        max_length=16,
        choices=OrderStatus.choices,
        default=OrderStatus.NEW,
        db_index=True,
    )
    total_price = models.DecimalField(
        verbose_name="Итого",
        max_digits=12,
        decimal_places=2,
        default=Decimal("0"),
    )

    created_at = models.DateTimeField(auto_now_add=True)
    modified_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"#{self.id} {self.name} ({self.total_price} ₸)"

    def recalculate_total(self) -> None:
        total = sum(
            (item.unit_price * item.quantity for item in self.items.all()),
            Decimal("0"),
        )
        self.total_price = total
        self.save(update_fields=["total_price", "modified_at"])


class OrderItem(models.Model):
    class Meta:
        verbose_name = "Позиция заказа"
        verbose_name_plural = "Позиции заказа"

    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(
        Product,
        related_name="order_items",
        on_delete=models.SET_NULL,
        null=True,
    )

    # Снапшот — чтобы изменение цены товара не ломало историю заказов.
    title = models.CharField(verbose_name="Название на момент заказа", max_length=256)
    unit_price = models.DecimalField(
        verbose_name="Цена за единицу",
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0"))],
    )
    quantity = models.PositiveIntegerField(
        verbose_name="Количество",
        validators=[MinValueValidator(1)],
        default=1,
    )

    @property
    def total(self) -> Decimal:
        return self.unit_price * self.quantity

    def __str__(self) -> str:
        return f"{self.title} x{self.quantity}"
