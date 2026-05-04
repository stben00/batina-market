from __future__ import annotations

from django.contrib import admin, messages
from django.db.models import Count, Q
from django.utils.html import format_html
from django.utils.safestring import mark_safe

from onlinestore_backend.apps.products.models import (
    Banner,
    Category,
    Product,
    ProductImage,
    ProductStatus,
)


# ---------------------------------------------------------------------------
# Custom filters
# ---------------------------------------------------------------------------


class HasImagesFilter(admin.SimpleListFilter):
    title = "Фото"
    parameter_name = "has_images"

    def lookups(self, request, model_admin):  # noqa: ANN001
        return (("yes", "✅ С фото"), ("no", "❌ Без фото"))

    def queryset(self, request, queryset):  # noqa: ANN001
        if self.value() == "yes":
            return queryset.annotate(_imgs=Count("images")).filter(_imgs__gt=0)
        if self.value() == "no":
            return queryset.annotate(_imgs=Count("images")).filter(_imgs=0)
        return queryset


class HasWholesaleFilter(admin.SimpleListFilter):
    title = "Оптовая цена"
    parameter_name = "has_wholesale"

    def lookups(self, request, model_admin):  # noqa: ANN001
        return (("yes", "✅ Указана"), ("no", "— Не указана"))

    def queryset(self, request, queryset):  # noqa: ANN001
        if self.value() == "yes":
            return queryset.filter(wholesale_price__isnull=False)
        if self.value() == "no":
            return queryset.filter(wholesale_price__isnull=True)
        return queryset


class LowStockFilter(admin.SimpleListFilter):
    title = "Остаток"
    parameter_name = "stock_state"

    def lookups(self, request, model_admin):  # noqa: ANN001
        return (
            ("out", "🔴 Нет в наличии"),
            ("low", "🟡 Заканчивается (≤5)"),
            ("ok", "🟢 В наличии"),
        )

    def queryset(self, request, queryset):  # noqa: ANN001
        if self.value() == "out":
            return queryset.filter(stock__lte=0)
        if self.value() == "low":
            return queryset.filter(stock__gt=0, stock__lte=5)
        if self.value() == "ok":
            return queryset.filter(stock__gt=5)
        return queryset


# ---------------------------------------------------------------------------
# Category admin
# ---------------------------------------------------------------------------


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "thumbnail",
        "indented_title",
        "icon_display",
        "slug",
        "products_count",
        "is_active",
        "sort_order",
    )
    list_display_links = ("indented_title",)
    list_editable = ("is_active", "sort_order")
    list_filter = ("is_active", "parent")
    search_fields = ("title", "slug")
    prepopulated_fields = {"slug": ("title",)}
    autocomplete_fields = ("parent",)
    ordering = ("parent__sort_order", "sort_order", "title")

    fieldsets = (
        (
            "Основное",
            {
                "fields": ("parent", "title", "slug"),
                "description": "Оставьте «Родительская категория» пустой для корневой категории.",
            },
        ),
        (
            "Внешний вид",
            {
                "fields": ("icon", "image"),
                "description": "Иконка — один emoji символ (🥜, 🌶️, 🍬 и т.п.). Изображение — необязательно.",
            },
        ),
        ("Отображение", {"fields": ("sort_order", "is_active")}),
    )

    def get_queryset(self, request):  # noqa: ANN001
        qs = super().get_queryset(request).select_related("parent")
        return qs.annotate(_products=Count("products"))

    @admin.display(description="")
    def thumbnail(self, obj: Category) -> str:
        if obj.image:
            return mark_safe(
                f'<img src="{obj.image.url}" '
                'style="height:40px;width:40px;object-fit:cover;border-radius:8px;'
                'box-shadow:0 1px 4px rgba(0,0,0,.1)" />'
            )
        if obj.icon:
            return mark_safe(
                f'<div style="height:40px;width:40px;border-radius:8px;background:#fff7ed;'
                f'display:flex;align-items:center;justify-content:center;font-size:20px">'
                f'{obj.icon}</div>'
            )
        return mark_safe(
            '<div style="height:40px;width:40px;border-radius:8px;background:#f3f4f6;'
            'display:flex;align-items:center;justify-content:center;color:#9ca3af;font-size:16px">📁</div>'
        )

    @admin.display(description="Название")
    def indented_title(self, obj: Category) -> str:
        if obj.parent_id:
            return format_html('<span style="margin-left:16px;color:#6b7280">↳</span> {}', obj.title)
        return format_html('<strong>{}</strong>', obj.title)

    @admin.display(description="Иконка")
    def icon_display(self, obj: Category) -> str:
        return obj.icon or "—"

    @admin.display(description="Товаров")
    def products_count(self, obj: Category) -> int:
        return getattr(obj, "_products", 0)


# ---------------------------------------------------------------------------
# ProductImage inline
# ---------------------------------------------------------------------------


class ProductImageInline(admin.StackedInline):
    model = ProductImage
    extra = 1
    max_num = 10
    fields = ("preview", "image", "alt", "is_main", "sort_order")
    readonly_fields = ("preview",)
    classes = ("collapse",)

    @admin.display(description="Превью")
    def preview(self, obj: ProductImage) -> str:
        if obj and obj.image:
            return mark_safe(
                f'<img src="{obj.image.url}" '
                'style="height:120px;width:120px;object-fit:cover;border-radius:10px;'
                'box-shadow:0 2px 8px rgba(0,0,0,.12);margin-bottom:4px" />'
            )
        return mark_safe(
            '<div style="height:120px;width:120px;border-radius:10px;background:#f3f4f6;'
            'display:flex;align-items:center;justify-content:center;color:#9ca3af;font-size:32px">'
            '📷</div>'
        )


# ---------------------------------------------------------------------------
# Product admin
# ---------------------------------------------------------------------------


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "thumb",
        "title",
        "category_path",
        "price_summary",
        "stock_badge",
        "flags",
        "status",
        "modified_at",
    )
    list_display_links = ("title",)
    list_editable = ("status",)
    list_filter = (
        "status",
        "category",
        "unit",
        "is_featured",
        "is_new",
        "is_on_sale",
        "is_popular",
        HasImagesFilter,
        HasWholesaleFilter,
        LowStockFilter,
    )
    search_fields = ("title", "slug", "sku", "short_description")
    prepopulated_fields = {"slug": ("title",)}
    autocomplete_fields = ("category", "subcategory")
    list_per_page = 30
    save_on_top = True
    date_hierarchy = "modified_at"
    ordering = ("-modified_at",)

    fieldsets = (
        (
            "Идентификация",
            {
                "fields": (("title", "sku"), "slug", ("category", "subcategory"), "status"),
                "description": "Slug заполняется автоматически из названия. "
                "Артикул (SKU) — необязателен.",
            },
        ),
        (
            "💰 Цены",
            {
                "fields": (
                    ("retail_price", "old_price"),
                    ("wholesale_price", "wholesale_min_qty"),
                    ("unit", "weight_grams"),
                ),
                "description": (
                    "Розничная цена обязательна. "
                    "Старая цена используется для отображения скидки на сайте. "
                    "Оптовая цена активируется при достижении минимального количества."
                ),
            },
        ),
        (
            "📦 Склад",
            {
                "fields": (("stock", "low_stock_threshold"),),
                "description": "При остатке ≤ порогу товар помечается жёлтым в списке.",
            },
        ),
        (
            "🏷️ Метки витрины",
            {
                "fields": (("is_featured", "is_new", "is_on_sale", "is_popular"),),
                "description": (
                    "⭐ Рекомендуемый — попадает в блок «Рекомендуем». "
                    "✨ Новинка — раздел новинок. "
                    "🔥 Скидка — блок акций (не забудьте указать старую цену). "
                    "📈 Популярный — блок популярных товаров."
                ),
            },
        ),
        (
            "📝 Описание",
            {
                "fields": ("short_description", "description"),
                "description": "Краткое описание — одна фраза для карточки каталога (до 300 символов).",
            },
        ),
    )

    inlines = [ProductImageInline]

    actions = [
        "action_activate",
        "action_deactivate",
        "action_archive",
        "action_mark_featured",
        "action_unmark_featured",
        "action_mark_new",
        "action_unmark_new",
        "action_mark_sale",
        "action_unmark_sale",
        "action_mark_popular",
        "action_unmark_popular",
    ]

    def get_queryset(self, request):  # noqa: ANN001
        return (
            super()
            .get_queryset(request)
            .select_related("category", "subcategory")
            .prefetch_related("images")
        )

    # ── Visual columns ──────────────────────────────────────────────────────

    @admin.display(description="")
    def thumb(self, obj: Product) -> str:
        main = obj.main_image
        if main and main.image:
            return mark_safe(
                f'<img src="{main.image.url}" '
                'style="height:52px;width:52px;object-fit:cover;border-radius:8px;'
                'box-shadow:0 2px 6px rgba(0,0,0,.10)" />'
            )
        return mark_safe(
            '<div style="height:52px;width:52px;border-radius:8px;background:#f3f4f6;'
            'display:flex;align-items:center;justify-content:center;'
            'color:#d1d5db;font-size:22px">📷</div>'
        )

    @admin.display(description="Категория", ordering="category__title")
    def category_path(self, obj: Product) -> str:
        parts = []
        if obj.category:
            parts.append(obj.category.title)
        if obj.subcategory:
            parts.append(obj.subcategory.title)
        if not parts:
            return mark_safe('<span style="color:#d1d5db">—</span>')
        return mark_safe(
            ' <span style="color:#d1d5db;font-size:10px">›</span> '.join(
                f'<span style="font-size:12px">{p}</span>' for p in parts
            )
        )

    @admin.display(description="Цена", ordering="retail_price")
    def price_summary(self, obj: Product) -> str:
        retail = f'{obj.retail_price:,.0f} ₸'.replace(",", " ")
        lines = [
            f'<div class="price-retail">{retail}'
        ]
        if obj.old_price and obj.old_price > obj.retail_price:
            old = f'{obj.old_price:,.0f} ₸'.replace(",", " ")
            pct = obj.discount_percent or 0
            lines[0] += (
                f' <span style="font-size:11px;color:#dc2626;font-weight:700">−{pct}%</span>'
            )
            lines.append(
                f'<div style="font-size:11px;color:#9ca3af;text-decoration:line-through">{old}</div>'
            )
        lines[0] += "</div>"
        if obj.wholesale_price:
            wh = f'{obj.wholesale_price:,.0f} ₸'.replace(",", " ")
            lines.append(
                f'<div class="price-wholesale">Опт от {obj.wholesale_min_qty} шт: {wh}</div>'
            )
        return mark_safe("".join(lines))

    @admin.display(description="Остаток", ordering="stock")
    def stock_badge(self, obj: Product) -> str:
        if obj.stock <= 0:
            color, bg, label = "#dc2626", "#fee2e2", "нет"
        elif obj.is_low_stock:
            color, bg, label = "#d97706", "#fef3c7", f"⚠ {obj.stock}"
        else:
            color, bg, label = "#059669", "#d1fae5", str(obj.stock)
        return format_html(
            '<span style="padding:3px 10px;border-radius:999px;background:{};color:{};'
            'font-weight:700;font-size:12px;white-space:nowrap">{}</span>',
            bg, color, label,
        )

    @admin.display(description="Метки")
    def flags(self, obj: Product) -> str:
        badges: list[str] = []
        if obj.is_featured:
            badges.append(
                '<span class="flag-badge flag-featured">⭐ Рек.</span>'
            )
        if obj.is_new:
            badges.append(
                '<span class="flag-badge flag-new">✨ New</span>'
            )
        if obj.is_on_sale:
            badges.append(
                '<span class="flag-badge flag-sale">🔥 Sale</span>'
            )
        if obj.is_popular:
            badges.append(
                '<span class="flag-badge flag-popular">📈 Топ</span>'
            )
        return mark_safe("".join(badges) or '<span style="color:#d1d5db">—</span>')

    # ── Bulk actions ────────────────────────────────────────────────────────

    def _bulk(self, request, qs, **kwargs) -> None:  # noqa: ANN001, ANN003
        updated = qs.update(**kwargs)
        self.message_user(request, f"Обновлено товаров: {updated}", messages.SUCCESS)

    @admin.action(description="✅ Активировать")
    def action_activate(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, status=ProductStatus.ACTIVE)

    @admin.action(description="📝 Перевести в черновик")
    def action_deactivate(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, status=ProductStatus.DRAFT)

    @admin.action(description="🗄️ Архивировать")
    def action_archive(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, status=ProductStatus.ARCHIVED)

    @admin.action(description="⭐ Отметить как рекомендуемые")
    def action_mark_featured(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_featured=True)

    @admin.action(description="⭐ Снять рекомендуемые")
    def action_unmark_featured(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_featured=False)

    @admin.action(description="✨ Отметить новинкой")
    def action_mark_new(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_new=True)

    @admin.action(description="✨ Убрать новинку")
    def action_unmark_new(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_new=False)

    @admin.action(description="🔥 Добавить скидку")
    def action_mark_sale(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_on_sale=True)

    @admin.action(description="🔥 Убрать скидку")
    def action_unmark_sale(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_on_sale=False)

    @admin.action(description="📈 Отметить популярным")
    def action_mark_popular(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_popular=True)

    @admin.action(description="📈 Убрать из популярных")
    def action_unmark_popular(self, request, qs):  # noqa: ANN001
        self._bulk(request, qs, is_popular=False)

    # ── Stats in changelist header ──────────────────────────────────────────

    def changelist_view(self, request, extra_context=None):  # noqa: ANN001
        extra_context = extra_context or {}
        stats = Product.objects.aggregate(
            total=Count("id"),
            active=Count("id", filter=Q(status=ProductStatus.ACTIVE)),
            no_images=Count("id", filter=Q(images__isnull=True)),
            low_stock=Count("id", filter=Q(stock__gt=0, stock__lte=5)),
            out_stock=Count("id", filter=Q(stock__lte=0)),
        )
        extra_context["product_stats"] = stats
        extra_context["stats_html"] = mark_safe(
            '<div class="product-stats">'
            f'<span class="stat-pill total">Всего: {stats["total"]}</span>'
            f'<span class="stat-pill active">Активных: {stats["active"]}</span>'
            f'<span class="stat-pill danger">Нет в наличии: {stats["out_stock"]}</span>'
            f'<span class="stat-pill warn">Заканчивается: {stats["low_stock"]}</span>'
            f'<span class="stat-pill info">Без фото: {stats["no_images"]}</span>'
            "</div>"
        )
        return super().changelist_view(request, extra_context=extra_context)


# ---------------------------------------------------------------------------
# Banner admin
# ---------------------------------------------------------------------------


@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ("banner_preview", "title", "subtitle_short", "link_display", "is_active", "sort_order", "created_at")
    list_display_links = ("title",)
    list_editable = ("is_active", "sort_order")
    list_filter = ("is_active",)
    search_fields = ("title", "subtitle")

    fieldsets = (
        (
            "Контент",
            {
                "fields": ("title", "subtitle", "image"),
                "description": "Заголовок и подзаголовок отображаются поверх изображения на сайте.",
            },
        ),
        (
            "Настройки",
            {
                "fields": ("link", "sort_order", "is_active"),
                "description": "Ссылка — куда ведёт клик по баннеру (можно относительную: /catalog).",
            },
        ),
    )

    @admin.display(description="")
    def banner_preview(self, obj: Banner) -> str:
        if obj.image:
            return mark_safe(
                f'<img src="{obj.image.url}" '
                'style="height:44px;width:140px;object-fit:cover;border-radius:8px;'
                'box-shadow:0 1px 4px rgba(0,0,0,.1)" />'
            )
        return mark_safe(
            '<div style="height:44px;width:140px;border-radius:8px;background:#f3f4f6;'
            'display:flex;align-items:center;justify-content:center;color:#9ca3af;font-size:13px">'
            'нет фото</div>'
        )

    @admin.display(description="Подзаголовок")
    def subtitle_short(self, obj: Banner) -> str:
        if not obj.subtitle:
            return mark_safe('<span style="color:#d1d5db">—</span>')
        if len(obj.subtitle) > 60:
            return obj.subtitle[:57] + "…"
        return obj.subtitle

    @admin.display(description="Ссылка")
    def link_display(self, obj: Banner) -> str:
        if not obj.link:
            return mark_safe('<span style="color:#d1d5db">—</span>')
        short = obj.link if len(obj.link) <= 40 else obj.link[:37] + "…"
        return format_html(
            '<a href="{}" target="_blank" style="font-size:12px;color:#6366f1">{}</a>',
            obj.link,
            short,
        )
