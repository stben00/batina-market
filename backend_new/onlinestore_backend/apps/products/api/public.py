from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from django.db.models import Prefetch, Q
from django.http import HttpRequest
from django.shortcuts import get_object_or_404
from ninja import Query, Router, Schema
from ninja.pagination import LimitOffsetPagination, paginate

from onlinestore_backend.apps.products.models import (
    Banner,
    Category,
    Product,
    ProductImage,
    ProductStatus,
)

router = Router(tags=["Catalog"])


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------


class ProductImageSchema(Schema):
    id: int
    url: str
    alt: str
    is_main: bool
    sort_order: int


class CategoryMiniSchema(Schema):
    id: int
    title: str
    slug: str


class SubcategorySchema(Schema):
    id: int
    title: str
    slug: str
    sort_order: int


class CategoryListSchema(Schema):
    id: int
    title: str
    slug: str
    icon: str
    image: Optional[str] = None
    sort_order: int
    subcategories: List[SubcategorySchema] = []


class ProductListItemSchema(Schema):
    id: int
    title: str
    slug: str
    short_description: str
    retail_price: float
    wholesale_price: Optional[float] = None
    wholesale_min_qty: Optional[int] = None
    old_price: Optional[float] = None
    unit: str
    unit_label: str
    stock: int
    in_stock: bool
    is_featured: bool
    is_new: bool
    is_on_sale: bool
    is_popular: bool
    discount_percent: Optional[int] = None
    category: Optional[CategoryMiniSchema] = None
    subcategory: Optional[CategoryMiniSchema] = None
    main_image: Optional[str] = None


class ProductDetailSchema(ProductListItemSchema):
    description: str
    sku: Optional[str] = None
    weight_grams: Optional[int] = None
    images: List[ProductImageSchema] = []


class BannerSchema(Schema):
    id: int
    title: str
    subtitle: str
    image: str
    link: str


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _build_product_qs() -> "models.QuerySet[Product]":  # type: ignore[name-defined]
    return (
        Product.objects
        .filter(status=ProductStatus.ACTIVE)
        .select_related("category", "subcategory")
        .prefetch_related(Prefetch("images", queryset=ProductImage.objects.order_by("-is_main", "sort_order")))
    )


def _serialize_product(p: Product, *, detail: bool = False) -> dict:
    data = {
        "id": p.id,
        "title": p.title,
        "slug": p.slug,
        "short_description": p.short_description,
        "retail_price": float(p.retail_price),
        "wholesale_price": float(p.wholesale_price) if p.wholesale_price is not None else None,
        "wholesale_min_qty": p.wholesale_min_qty if p.wholesale_price is not None else None,
        "old_price": float(p.old_price) if p.old_price is not None else None,
        "unit": p.unit,
        "unit_label": p.get_unit_display(),
        "stock": p.stock,
        "in_stock": p.stock > 0,
        "is_featured": p.is_featured,
        "is_new": p.is_new,
        "is_on_sale": p.is_on_sale,
        "is_popular": p.is_popular,
        "discount_percent": p.discount_percent,
        "category": (
            {"id": p.category.id, "title": p.category.title, "slug": p.category.slug}
            if p.category_id else None
        ),
        "subcategory": (
            {"id": p.subcategory.id, "title": p.subcategory.title, "slug": p.subcategory.slug}
            if p.subcategory_id else None
        ),
        "main_image": p.main_image.image.url if p.main_image else None,
    }
    if detail:
        data.update(
            description=p.description,
            sku=p.sku,
            weight_grams=p.weight_grams,
            images=[
                {
                    "id": img.id,
                    "url": img.image.url,
                    "alt": img.alt,
                    "is_main": img.is_main,
                    "sort_order": img.sort_order,
                }
                for img in p.images.all()
            ],
        )
    return data


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------


@router.get(
    "/categories/",
    response={200: List[CategoryListSchema]},
    description="Список корневых категорий с подкатегориями. Только активные.",
)
def list_categories(request: HttpRequest):
    roots = (
        Category.objects
        .filter(parent__isnull=True, is_active=True)
        .prefetch_related("children")
        .order_by("sort_order", "title")
    )
    data = []
    for root in roots:
        data.append(
            {
                "id": root.id,
                "title": root.title,
                "slug": root.slug,
                "icon": root.icon,
                "image": root.image.url if root.image else None,
                "sort_order": root.sort_order,
                "subcategories": [
                    {
                        "id": c.id,
                        "title": c.title,
                        "slug": c.slug,
                        "sort_order": c.sort_order,
                    }
                    for c in root.children.all()
                    if c.is_active
                ],
            }
        )
    return 200, data


# ---------------------------------------------------------------------------
# Products — list with filters + pagination
# ---------------------------------------------------------------------------


@router.get(
    "/products/",
    response={200: List[ProductListItemSchema]},
    description="Список товаров с фильтрами и пагинацией.",
)
@paginate(LimitOffsetPagination)
def list_products(
    request: HttpRequest,
    q: Optional[str] = Query(None, description="Поиск по названию/описанию"),
    category: Optional[str] = Query(None, description="Slug или ID корневой категории"),
    subcategory: Optional[str] = Query(None, description="Slug или ID подкатегории"),
    is_featured: Optional[bool] = Query(None),
    is_new: Optional[bool] = Query(None),
    is_on_sale: Optional[bool] = Query(None),
    is_popular: Optional[bool] = Query(None),
    in_stock: Optional[bool] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    sort: Optional[str] = Query(
        "popular",
        description="popular | new | price_asc | price_desc",
    ),
):
    qs = _build_product_qs()

    if q:
        qs = qs.filter(
            Q(title__icontains=q)
            | Q(short_description__icontains=q)
            | Q(description__icontains=q)
            | Q(sku__icontains=q)
        )
    if category:
        qs = qs.filter(Q(category__slug=category) | Q(category_id=_maybe_int(category)))
    if subcategory:
        qs = qs.filter(Q(subcategory__slug=subcategory) | Q(subcategory_id=_maybe_int(subcategory)))
    if is_featured is not None:
        qs = qs.filter(is_featured=is_featured)
    if is_new is not None:
        qs = qs.filter(is_new=is_new)
    if is_on_sale is not None:
        qs = qs.filter(is_on_sale=is_on_sale)
    if is_popular is not None:
        qs = qs.filter(is_popular=is_popular)
    if in_stock:
        qs = qs.filter(stock__gt=0)
    if min_price is not None:
        qs = qs.filter(retail_price__gte=min_price)
    if max_price is not None:
        qs = qs.filter(retail_price__lte=max_price)

    sort_map = {
        "popular": ("-is_popular", "-is_featured", "-modified_at"),
        "new": ("-created_at",),
        "price_asc": ("retail_price",),
        "price_desc": ("-retail_price",),
    }
    qs = qs.order_by(*sort_map.get(sort or "popular", sort_map["popular"]))

    return [_serialize_product(p) for p in qs]


def _maybe_int(val: str) -> Optional[int]:
    try:
        return int(val)
    except (TypeError, ValueError):
        return None


# ---------------------------------------------------------------------------
# Product detail by slug
# ---------------------------------------------------------------------------


@router.get(
    "/products/{slug}/",
    response={200: ProductDetailSchema, 404: dict},
    description="Детальная карточка товара по slug.",
)
def get_product(request: HttpRequest, slug: str):
    product = (
        _build_product_qs()
        .filter(slug=slug)
        .first()
    )
    if not product:
        return 404, {"detail": "Товар не найден"}
    return 200, _serialize_product(product, detail=True)


# ---------------------------------------------------------------------------
# Banners
# ---------------------------------------------------------------------------


@router.get(
    "/banners/",
    response={200: List[BannerSchema]},
    description="Активные баннеры для главной.",
)
def list_banners(request: HttpRequest):
    banners = Banner.objects.filter(is_active=True).order_by("sort_order", "-created_at")
    return 200, [
        {
            "id": b.id,
            "title": b.title,
            "subtitle": b.subtitle,
            "image": b.image.url if b.image else "",
            "link": b.link,
        }
        for b in banners
    ]
