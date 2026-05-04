from decimal import Decimal

import django.core.validators
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("title", models.CharField(max_length=120, verbose_name="Название")),
                ("slug", models.SlugField(blank=True, max_length=140, unique=True, verbose_name="Slug")),
                (
                    "image",
                    models.ImageField(blank=True, null=True, upload_to="category_images/", verbose_name="Изображение"),
                ),
                (
                    "icon",
                    models.CharField(
                        blank=True,
                        default="",
                        help_text="Короткий emoji для быстрой навигации, например 🥜",
                        max_length=8,
                        verbose_name="Иконка (emoji)",
                    ),
                ),
                (
                    "sort_order",
                    models.PositiveIntegerField(db_index=True, default=0, verbose_name="Порядок"),
                ),
                ("is_active", models.BooleanField(db_index=True, default=True, verbose_name="Активна")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("modified_at", models.DateTimeField(auto_now=True)),
                (
                    "parent",
                    models.ForeignKey(
                        blank=True,
                        help_text="Оставьте пустым, если это корневая категория.",
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="children",
                        to="products.category",
                        verbose_name="Родительская категория",
                    ),
                ),
            ],
            options={
                "verbose_name": "Категория",
                "verbose_name_plural": "Категории",
                "ordering": ("sort_order", "title"),
            },
        ),
        migrations.CreateModel(
            name="Product",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("title", models.CharField(max_length=256, verbose_name="Название")),
                ("slug", models.SlugField(blank=True, max_length=280, unique=True, verbose_name="Slug")),
                (
                    "sku",
                    models.CharField(
                        blank=True, max_length=64, null=True, unique=True, verbose_name="Артикул (SKU)"
                    ),
                ),
                (
                    "short_description",
                    models.CharField(
                        blank=True,
                        default="",
                        help_text="Одна ёмкая фраза для карточки каталога.",
                        max_length=300,
                        verbose_name="Краткое описание",
                    ),
                ),
                ("description", models.TextField(blank=True, default="", verbose_name="Полное описание")),
                (
                    "retail_price",
                    models.DecimalField(
                        decimal_places=2,
                        max_digits=12,
                        validators=[django.core.validators.MinValueValidator(Decimal("0"))],
                        verbose_name="Розничная цена",
                    ),
                ),
                (
                    "wholesale_price",
                    models.DecimalField(
                        blank=True,
                        decimal_places=2,
                        max_digits=12,
                        null=True,
                        validators=[django.core.validators.MinValueValidator(Decimal("0"))],
                        verbose_name="Оптовая цена",
                    ),
                ),
                (
                    "wholesale_min_qty",
                    models.PositiveIntegerField(default=1, verbose_name="Мин. кол-во для оптовой цены"),
                ),
                (
                    "old_price",
                    models.DecimalField(
                        blank=True,
                        decimal_places=2,
                        max_digits=12,
                        null=True,
                        validators=[django.core.validators.MinValueValidator(Decimal("0"))],
                        verbose_name="Старая цена (для отображения скидки)",
                    ),
                ),
                (
                    "unit",
                    models.CharField(
                        choices=[
                            ("pcs", "шт"),
                            ("g100", "100 г"),
                            ("g250", "250 г"),
                            ("g500", "500 г"),
                            ("kg", "кг"),
                            ("pack", "упаковка"),
                            ("box", "коробка"),
                            ("bottle", "бутылка"),
                            ("jar", "банка"),
                            ("set", "набор"),
                        ],
                        default="pcs",
                        max_length=16,
                        verbose_name="Единица измерения",
                    ),
                ),
                (
                    "weight_grams",
                    models.PositiveIntegerField(
                        blank=True,
                        help_text="Заполняется для фасованных товаров.",
                        null=True,
                        verbose_name="Вес, г",
                    ),
                ),
                ("stock", models.IntegerField(default=0, verbose_name="Остаток")),
                ("low_stock_threshold", models.PositiveIntegerField(default=5, verbose_name="Порог низкого остатка")),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("active", "Активен"),
                            ("draft", "Черновик"),
                            ("archived", "В архиве"),
                        ],
                        db_index=True,
                        default="active",
                        max_length=16,
                        verbose_name="Статус",
                    ),
                ),
                ("is_featured", models.BooleanField(db_index=True, default=False, verbose_name="Рекомендуемый")),
                ("is_new", models.BooleanField(db_index=True, default=False, verbose_name="Новинка")),
                ("is_on_sale", models.BooleanField(db_index=True, default=False, verbose_name="Скидка")),
                ("is_popular", models.BooleanField(db_index=True, default=False, verbose_name="Популярный")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("modified_at", models.DateTimeField(auto_now=True)),
                (
                    "category",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="products",
                        to="products.category",
                        verbose_name="Категория",
                    ),
                ),
                (
                    "subcategory",
                    models.ForeignKey(
                        blank=True,
                        help_text="Обязательно должна быть дочерней категории, выбранной выше.",
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="products_as_sub",
                        to="products.category",
                        verbose_name="Подкатегория",
                    ),
                ),
            ],
            options={
                "verbose_name": "Товар",
                "verbose_name_plural": "Товары",
                "ordering": ("-is_featured", "-created_at"),
            },
        ),
        migrations.CreateModel(
            name="ProductImage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("image", models.ImageField(upload_to="product_images/", verbose_name="Изображение")),
                ("alt", models.CharField(blank=True, default="", max_length=200, verbose_name="Alt-текст")),
                ("is_main", models.BooleanField(default=False, verbose_name="Главное")),
                ("sort_order", models.PositiveIntegerField(default=0, verbose_name="Порядок")),
                (
                    "product",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="images",
                        to="products.product",
                        verbose_name="Товар",
                    ),
                ),
            ],
            options={
                "verbose_name": "Фотография товара",
                "verbose_name_plural": "Фотографии товаров",
                "ordering": ("-is_main", "sort_order", "id"),
            },
        ),
        migrations.CreateModel(
            name="Banner",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("title", models.CharField(blank=True, default="", max_length=120, verbose_name="Заголовок")),
                ("subtitle", models.CharField(blank=True, default="", max_length=200, verbose_name="Подзаголовок")),
                ("image", models.ImageField(upload_to="banner_images/", verbose_name="Изображение")),
                ("link", models.CharField(blank=True, default="", max_length=500, verbose_name="Ссылка при клике")),
                ("is_active", models.BooleanField(db_index=True, default=True, verbose_name="Активен")),
                ("sort_order", models.PositiveIntegerField(default=0, verbose_name="Порядок")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "Баннер",
                "verbose_name_plural": "Баннеры",
                "ordering": ("sort_order", "-created_at"),
            },
        ),
        migrations.AddIndex(
            model_name="category",
            index=models.Index(fields=["parent", "is_active"], name="products_ca_parent__7a6e3a_idx"),
        ),
        migrations.AddIndex(
            model_name="category",
            index=models.Index(fields=["slug"], name="products_ca_slug_8e2a1d_idx"),
        ),
        migrations.AddIndex(
            model_name="product",
            index=models.Index(fields=["status", "is_featured"], name="products_pr_status_5b8f01_idx"),
        ),
        migrations.AddIndex(
            model_name="product",
            index=models.Index(fields=["category", "subcategory"], name="products_pr_catego_27ff09_idx"),
        ),
        migrations.AddIndex(
            model_name="product",
            index=models.Index(fields=["slug"], name="products_pr_slug_2a77ff_idx"),
        ),
        migrations.AddIndex(
            model_name="product",
            index=models.Index(fields=["sku"], name="products_pr_sku_c1b4a2_idx"),
        ),
    ]
