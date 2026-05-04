from __future__ import annotations

from django.contrib import admin, messages
from django.db.models import Count, Q, Sum
from django.utils.html import format_html
from django.utils.safestring import mark_safe

from onlinestore_backend.apps.orders.models import Order, OrderItem, OrderStatus
from onlinestore_backend.apps.products.models import Product


# ---------------------------------------------------------------------------
# Order item inline
# ---------------------------------------------------------------------------


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    autocomplete_fields = ("product",)
    fields = ("product_thumb", "product", "title", "unit_price", "quantity", "line_total")
    readonly_fields = ("product_thumb", "title", "unit_price", "line_total")
    verbose_name = "Позиция"
    verbose_name_plural = "Состав заказа"

    def get_queryset(self, request):  # noqa: ANN001
        return super().get_queryset(request).select_related("product__images")

    @admin.display(description="")
    def product_thumb(self, obj: OrderItem) -> str:
        if obj.pk and obj.product:
            main = obj.product.main_image
            if main and main.image:
                return mark_safe(
                    f'<img src="{main.image.url}" '
                    'style="height:44px;width:44px;object-fit:cover;border-radius:6px;'
                    'box-shadow:0 1px 4px rgba(0,0,0,.08)" />'
                )
        return mark_safe(
            '<div style="height:44px;width:44px;border-radius:6px;background:#f3f4f6;'
            'display:flex;align-items:center;justify-content:center;color:#d1d5db;font-size:18px">📦</div>'
        )

    @admin.display(description="Сумма строки")
    def line_total(self, obj: OrderItem) -> str:
        if not obj or not obj.pk:
            return "—"
        total = obj.unit_price * obj.quantity
        return format_html(
            '<strong>{} ₸</strong>',
            f"{total:,.0f}".replace(",", " "),
        )


# ---------------------------------------------------------------------------
# Order admin
# ---------------------------------------------------------------------------

STATUS_COLORS = {
    OrderStatus.NEW:        ("#1e40af", "#dbeafe"),
    OrderStatus.PROCESSING: ("#92400e", "#fef3c7"),
    OrderStatus.SHIPPED:    ("#5b21b6", "#ede9fe"),
    OrderStatus.DELIVERED:  ("#065f46", "#d1fae5"),
    OrderStatus.CANCELED:   ("#6b7280", "#f3f4f6"),
}

STATUS_ICONS = {
    OrderStatus.NEW:        "🔵",
    OrderStatus.PROCESSING: "🟡",
    OrderStatus.SHIPPED:    "🟣",
    OrderStatus.DELIVERED:  "🟢",
    OrderStatus.CANCELED:   "⚫",
}


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_id",
        "customer",
        "status_badge",
        "items_summary",
        "total_formatted",
        "created_at",
    )
    list_display_links = ("order_id", "customer")
    list_filter = ("status",)
    search_fields = ("name", "phone", "email", "comment")
    date_hierarchy = "created_at"
    inlines = [OrderItemInline]
    list_per_page = 30
    save_on_top = True
    ordering = ("-created_at",)

    readonly_fields = (
        "created_at",
        "modified_at",
        "total_price",
        "order_summary",
    )

    fieldsets = (
        (
            "📋 Заказ",
            {
                "fields": ("order_summary", "status"),
            },
        ),
        (
            "👤 Клиент",
            {
                "fields": (("name", "phone"), "email", "comment"),
            },
        ),
        (
            "💰 Финансы",
            {
                "fields": ("total_price",),
                "description": "Итого пересчитывается автоматически из позиций заказа.",
            },
        ),
        (
            "🕐 Даты",
            {
                "fields": (("created_at", "modified_at"),),
                "classes": ("collapse",),
            },
        ),
    )

    actions = [
        "action_set_processing",
        "action_set_shipped",
        "action_set_delivered",
        "action_set_canceled",
        "action_recalculate_total",
    ]

    def get_queryset(self, request):  # noqa: ANN001
        return (
            super()
            .get_queryset(request)
            .prefetch_related("items__product__images")
            .annotate(_items_count=Count("items"))
        )

    # ── Visual columns ──────────────────────────────────────────────────────

    @admin.display(description="№", ordering="id")
    def order_id(self, obj: Order) -> str:
        return format_html('<strong style="font-size:14px">#{}</strong>', obj.id)

    @admin.display(description="Клиент", ordering="name")
    def customer(self, obj: Order) -> str:
        return format_html(
            '<div style="line-height:1.4">'
            '<div style="font-weight:600">{}</div>'
            '<div style="font-size:12px;color:#6b7280">{}</div>'
            "</div>",
            obj.name,
            obj.phone,
        )

    @admin.display(description="Статус", ordering="status")
    def status_badge(self, obj: Order) -> str:
        color, bg = STATUS_COLORS.get(obj.status, ("#374151", "#f3f4f6"))
        icon = STATUS_ICONS.get(obj.status, "•")
        label = obj.get_status_display()
        return format_html(
            '<span style="padding:4px 12px;border-radius:999px;background:{};color:{};'
            'font-weight:700;font-size:12px;white-space:nowrap">{} {}</span>',
            bg, color, icon, label,
        )

    @admin.display(description="Позиций", ordering="_items_count")
    def items_summary(self, obj: Order) -> str:
        count = getattr(obj, "_items_count", obj.items.count())
        return format_html(
            '<span style="background:#f3f4f6;padding:2px 8px;border-radius:6px;'
            'font-size:12px;font-weight:600">{} шт.</span>',
            count,
        )

    @admin.display(description="Итого", ordering="total_price")
    def total_formatted(self, obj: Order) -> str:
        formatted = f"{obj.total_price:,.0f}".replace(",", " ")
        return format_html('<strong style="font-size:14px">{} ₸</strong>', formatted)

    @admin.display(description="Информация о заказе")
    def order_summary(self, obj: Order) -> str:
        if not obj.pk:
            return "—"
        count = obj.items.count()
        color, bg = STATUS_COLORS.get(obj.status, ("#374151", "#f3f4f6"))
        icon = STATUS_ICONS.get(obj.status, "•")
        formatted_total = f"{obj.total_price:,.0f}".replace(",", " ")
        return mark_safe(
            f'<div style="display:flex;gap:16px;align-items:center;padding:12px 16px;'
            f'background:#f9fafb;border-radius:10px;border:1px solid #e5e7eb">'
            f'<div>'
            f'<div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em">Заказ</div>'
            f'<div style="font-size:22px;font-weight:900">#{obj.id}</div>'
            f'</div>'
            f'<div>'
            f'<div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em">Статус</div>'
            f'<div><span style="padding:3px 10px;border-radius:999px;background:{bg};color:{color};'
            f'font-weight:700;font-size:13px">{icon} {obj.get_status_display()}</span></div>'
            f'</div>'
            f'<div>'
            f'<div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em">Позиций</div>'
            f'<div style="font-size:16px;font-weight:700">{count}</div>'
            f'</div>'
            f'<div>'
            f'<div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em">Итого</div>'
            f'<div style="font-size:20px;font-weight:900;color:#059669">{formatted_total} ₸</div>'
            f'</div>'
            f'</div>'
        )

    # ── Bulk actions ────────────────────────────────────────────────────────

    def _set_status(self, request, qs, status: str, label: str) -> None:  # noqa: ANN001
        updated = qs.update(status=status)
        self.message_user(request, f"{label}: {updated} заказ(ов)", messages.SUCCESS)

    @admin.action(description="🟡 → В обработке")
    def action_set_processing(self, request, qs):  # noqa: ANN001
        self._set_status(request, qs, OrderStatus.PROCESSING, "Переведено в обработку")

    @admin.action(description="🟣 → Отправлен")
    def action_set_shipped(self, request, qs):  # noqa: ANN001
        self._set_status(request, qs, OrderStatus.SHIPPED, "Отмечено как отправлено")

    @admin.action(description="🟢 → Доставлен")
    def action_set_delivered(self, request, qs):  # noqa: ANN001
        self._set_status(request, qs, OrderStatus.DELIVERED, "Отмечено как доставлено")

    @admin.action(description="⚫ → Отменить")
    def action_set_canceled(self, request, qs):  # noqa: ANN001
        self._set_status(request, qs, OrderStatus.CANCELED, "Отменено")

    @admin.action(description="🔄 Пересчитать сумму")
    def action_recalculate_total(self, request, qs):  # noqa: ANN001
        for order in qs:
            order.recalculate_total()
        self.message_user(request, f"Пересчитано заказов: {qs.count()}", messages.SUCCESS)

    # ── Changelist stats ────────────────────────────────────────────────────

    def changelist_view(self, request, extra_context=None):  # noqa: ANN001
        extra_context = extra_context or {}
        stats = Order.objects.aggregate(
            total=Count("id"),
            new=Count("id", filter=Q(status=OrderStatus.NEW)),
            processing=Count("id", filter=Q(status=OrderStatus.PROCESSING)),
            today_revenue=Sum(
                "total_price",
                filter=Q(status=OrderStatus.DELIVERED),
            ),
        )
        revenue = stats["today_revenue"] or 0
        formatted_revenue = f"{revenue:,.0f}".replace(",", " ")
        extra_context["stats_html"] = mark_safe(
            '<div class="product-stats">'
            f'<span class="stat-pill total">Всего заказов: {stats["total"]}</span>'
            f'<span class="stat-pill info">🔵 Новых: {stats["new"]}</span>'
            f'<span class="stat-pill warn">🟡 В обработке: {stats["processing"]}</span>'
            f'<span class="stat-pill active">💰 Выручка (доставлено): {formatted_revenue} ₸</span>'
            "</div>"
        )
        return super().changelist_view(request, extra_context=extra_context)
