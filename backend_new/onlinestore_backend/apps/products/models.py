from __future__ import annotations

from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models
from django.utils.text import slugify


# ---------------------------------------------------------------------------
# Choices
# ---------------------------------------------------------------------------


class ProductStatus(models.TextChoices):
    ACTIVE = "active", "Активен"
    DRAFT = "draft", "Черновик"
    ARCHIVED = "archived", "В архиве"


class ProductUnit(models.TextChoices):
    """Единицы измерения товара."""

    PIECE = "pcs", "шт"
    GRAM_100 = "g100", "100 г"
    GRAM_250 = "g250", "250 г"
    GRAM_500 = "g500", "500 г"
    KG = "kg", "кг"
    PACK = "pack", "упаковка"
    BOX = "box", "коробка"
    BOTTLE = "bottle", "бутылка"
    JAR = "jar", "банка"
    SET = "set", "набор"


# ---------------------------------------------------------------------------
# Category
# ---------------------------------------------------------------------------


class Category(models.Model):
    """Категория товаров. Самоссылочное дерево: у подкатегории задан ``parent``."""

    class Meta:
        verbose_name = "Категория"
        verbose_name_plural = "Категории"
        ordering = ("sort_order", "title")
        indexes = [
            models.Index(fields=["parent", "is_active"]),
            models.Index(fields=["slug"]),
        ]

    parent = models.ForeignKey(
        "self",
        verbose_name="Родительская категория",
        related_name="children",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        help_text="Оставьте пустым, если это корневая категория.",
    )
    title = models.CharField(verbose_name="Название", max_length=120)
    slug = models.SlugField(verbose_name="Slug", max_length=140, unique=True, blank=True)
    image = models.ImageField(verbose_name="Изображение", upload_to="category_images/", null=True, blank=True)
    icon = models.CharField(
        verbose_name="Иконка (emoji)",
        max_length=8,
        blank=True,
        default="",
        help_text="Короткий emoji для быстрой навигации, например 🥜",
    )
    sort_order = models.PositiveIntegerField(verbose_name="Порядок", default=0, db_index=True)
    is_active = models.BooleanField(verbose_name="Активна", default=True, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True)
    modified_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        if self.parent_id:
            return f"{self.parent.title} / {self.title}"
        return self.title

    def save(self, *args, **kwargs) -> None:  # noqa: ANN002, ANN003
        if not self.slug:
            self.slug = _unique_slug(Category, self.title)
        super().save(*args, **kwargs)

    @property
    def is_root(self) -> bool:
        return self.parent_id is None


# ---------------------------------------------------------------------------
# Product
# ---------------------------------------------------------------------------


class Product(models.Model):
    class Meta:
        verbose_name = "Товар"
        verbose_name_plural = "Товары"
        ordering = ("-is_featured", "-created_at")
        indexes = [
            models.Index(fields=["status", "is_featured"]),
            models.Index(fields=["category", "subcategory"]),
            models.Index(fields=["slug"]),
            models.Index(fields=["sku"]),
        ]

    # --- Связи
    category = models.ForeignKey(
        Category,
        verbose_name="Категория",
        related_name="products",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    subcategory = models.ForeignKey(
        Category,
        verbose_name="Подкатегория",
        related_name="products_as_sub",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="Обязательно должна быть дочерней категории, выбранной выше.",
    )

    # --- Идентификация
    title = models.CharField(verbose_name="Название", max_length=256)
    slug = models.SlugField(verbose_name="Slug", max_length=280, unique=True, blank=True)
    sku = models.CharField(verbose_name="Артикул (SKU)", max_length=64, unique=True, blank=True, null=True)

    # --- Тексты
    short_description = models.CharField(
        verbose_name="Краткое описание",
        max_length=300,
        blank=True,
        default="",
        help_text="Одна ёмкая фраза для карточки каталога.",
    )
    description = models.TextField(verbose_name="Полное описание", blank=True, default="")

    # --- Цены
    retail_price = models.DecimalField(
        verbose_name="Розничная цена",
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0"))],
    )
    wholesale_price = models.DecimalField(
        verbose_name="Оптовая цена",
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0"))],
        null=True,
        blank=True,
    )
    wholesale_min_qty = models.PositiveIntegerField(
        verbose_name="Мин. кол-во для оптовой цены",
        default=1,
    )
    old_price = models.DecimalField(
        verbose_name="Старая цена (для отображения скидки)",
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0"))],
        null=True,
        blank=True,
    )

    # --- Характеристики
    unit = models.CharField(
        verbose_name="Единица измерения",
        max_length=16,
        choices=ProductUnit.choices,
        default=ProductUnit.PIECE,
    )
    weight_grams = models.PositiveIntegerField(
        verbose_name="Вес, г",
        null=True,
        blank=True,
        help_text="Заполняется для фасованных товаров.",
    )
    stock = models.IntegerField(verbose_name="Остаток", default=0)
    low_stock_threshold = models.PositiveIntegerField(
        verbose_name="Порог низкого остатка",
        default=5,
    )

    # --- Флаги
    status = models.CharField(
        verbose_name="Статус",
        max_length=16,
        choices=ProductStatus.choices,
        default=ProductStatus.ACTIVE,
        db_index=True,
    )
    is_featured = models.BooleanField(verbose_name="Рекомендуемый", default=False, db_index=True)
    is_new = models.BooleanField(verbose_name="Новинка", default=False, db_index=True)
    is_on_sale = models.BooleanField(verbose_name="Скидка", default=False, db_index=True)
    is_popular = models.BooleanField(verbose_name="Популярный", default=False, db_index=True)

    # --- Тайминги
    created_at = models.DateTimeField(auto_now_add=True)
    modified_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.title

    def save(self, *args, **kwargs) -> None:  # noqa: ANN002, ANN003
        if not self.slug:
            self.slug = _unique_slug(Product, self.title)
        super().save(*args, **kwargs)

    # ---- Helpers для админки и API ----

    @property
    def is_active(self) -> bool:
        return self.status == ProductStatus.ACTIVE

    @property
    def is_low_stock(self) -> bool:
        return 0 < self.stock <= self.low_stock_threshold

    @property
    def is_out_of_stock(self) -> bool:
        return self.stock <= 0

    @property
    def main_image(self) -> ProductImage | None:
        for img in self.images.all():
            if img.is_main:
                return img
        return self.images.first()

    @property
    def discount_percent(self) -> int | None:
        if self.old_price and self.old_price > self.retail_price:
            return int(round((1 - self.retail_price / self.old_price) * 100))
        return None


# ---------------------------------------------------------------------------
# ProductImage
# ---------------------------------------------------------------------------


class ProductImage(models.Model):
    class Meta:
        verbose_name = "Фотография товара"
        verbose_name_plural = "Фотографии товаров"
        ordering = ("-is_main", "sort_order", "id")

    product = models.ForeignKey(
        Product,
        verbose_name="Товар",
        related_name="images",
        on_delete=models.CASCADE,
    )
    image = models.ImageField(verbose_name="Изображение", upload_to="product_images/")
    alt = models.CharField(verbose_name="Alt-текст", max_length=200, blank=True, default="")
    is_main = models.BooleanField(verbose_name="Главное", default=False)
    sort_order = models.PositiveIntegerField(verbose_name="Порядок", default=0)

    def __str__(self) -> str:
        return f"Image #{self.id} for {self.product.title}"

    def save(self, *args, **kwargs) -> None:  # noqa: ANN002, ANN003
        super().save(*args, **kwargs)
        # Гарантируем, что у товара не больше одной главной фотографии.
        if self.is_main:
            (
                ProductImage.objects
                .filter(product_id=self.product_id)
                .exclude(pk=self.pk)
                .update(is_main=False)
            )


# ---------------------------------------------------------------------------
# Banner
# ---------------------------------------------------------------------------


class Banner(models.Model):
    class Meta:
        verbose_name = "Баннер"
        verbose_name_plural = "Баннеры"
        ordering = ("sort_order", "-created_at")

    title = models.CharField(verbose_name="Заголовок", max_length=120, blank=True, default="")
    subtitle = models.CharField(verbose_name="Подзаголовок", max_length=200, blank=True, default="")
    image = models.ImageField(verbose_name="Изображение", upload_to="banner_images/")
    link = models.CharField(verbose_name="Ссылка при клике", max_length=500, blank=True, default="")
    is_active = models.BooleanField(verbose_name="Активен", default=True, db_index=True)
    sort_order = models.PositiveIntegerField(verbose_name="Порядок", default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.title or f"Banner #{self.id}"


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _unique_slug(model_cls: type[models.Model], value: str) -> str:
    """Сгенерировать уникальный slug, добавляя суффикс если нужно."""
    base = slugify(value, allow_unicode=True) or "item"
    slug = base
    n = 2
    while model_cls.objects.filter(slug=slug).exists():
        slug = f"{base}-{n}"
        n += 1
    return slug
