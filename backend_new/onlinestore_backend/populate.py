"""Наполняет БД реальными категориями и демо-товарами магазина сладостей/бакалеи.

Запуск::

    python manage.py shell < populate.py
    # или
    python populate.py
"""
from __future__ import annotations

import os
import random
from decimal import Decimal
from io import BytesIO

import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "onlinestore_backend.core.settings")
django.setup()

from django.core.files import File  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

from onlinestore_backend.apps.products.models import (  # noqa: E402
    Banner,
    Category,
    Product,
    ProductImage,
    ProductStatus,
    ProductUnit,
)

# ---------------------------------------------------------------------------
# Структура категорий — реальные для магазина
# ---------------------------------------------------------------------------

CATEGORY_TREE: list[dict] = [
    {
        "title": "Сухофрукты",
        "icon": "🍑",
        "children": ["Курага", "Чернослив", "Финики", "Изюм", "Инжир", "Цукаты"],
    },
    {
        "title": "Орехи и семечки",
        "icon": "🥜",
        "children": ["Грецкий орех", "Миндаль", "Кешью", "Фундук", "Арахис", "Фисташки", "Семечки"],
    },
    {
        "title": "Конфеты на развес",
        "icon": "🍬",
        "children": ["Шоколадные", "Карамель", "Желейные", "С начинкой"],
    },
    {
        "title": "Коробочные конфеты и наборы",
        "icon": "🎁",
        "children": ["Ассорти", "Праздничные", "Премиум"],
    },
    {
        "title": "Шоколад и батончики",
        "icon": "🍫",
        "children": ["Плиточный шоколад", "Батончики", "Шоколадные фигуры"],
    },
    {
        "title": "Печенье, вафли и рулеты",
        "icon": "🍪",
        "children": ["Печенье", "Вафли", "Рулеты"],
    },
    {
        "title": "Мармелад, зефир и жевательные сладости",
        "icon": "🍭",
        "children": ["Мармелад", "Зефир", "Пастила", "Жевательные"],
    },
    {
        "title": "Восточные сладости",
        "icon": "🥮",
        "children": ["Халва", "Рахат-лукум", "Пахлава", "Козинаки"],
    },
    {
        "title": "Специи и приправы",
        "icon": "🌶️",
        "children": ["Базовые специи", "Смеси для мяса", "Для выпечки", "Для плова"],
    },
    {
        "title": "Специи на развес",
        "icon": "🧂",
        "children": ["Целые", "Молотые", "Травы"],
    },
    {
        "title": "Соусы и заправки",
        "icon": "🥫",
        "children": ["Острые", "Соевые", "Для салатов"],
    },
    {
        "title": "Бакалея",
        "icon": "🌾",
        "children": ["Крупы", "Макароны", "Мука", "Сахар и соль"],
    },
    {
        "title": "Азиатские товары",
        "icon": "🍜",
        "children": ["Лапша", "Водоросли", "Соусы", "Снеки"],
    },
    {
        "title": "Напитки и добавки",
        "icon": "🍵",
        "children": ["Чай", "Кофе", "Какао", "Сиропы"],
    },
    {
        "title": "Детские сладости",
        "icon": "🧁",
        "children": ["Жвачки", "Леденцы", "Шоколадные яйца"],
    },
    {
        "title": "Подарочные наборы",
        "icon": "🎀",
        "children": ["Корпоративные", "Праздничные", "Премиум"],
    },
]


# ---------------------------------------------------------------------------
# Placeholder-картинки
# ---------------------------------------------------------------------------

PALETTE = [
    (245, 158, 11),  # amber
    (217, 119, 6),
    (180, 83, 9),
    (234, 88, 12),
    (190, 18, 60),
    (120, 53, 15),
    (132, 204, 22),
    (22, 163, 74),
]


def placeholder_image(width: int, height: int, label: str = "") -> BytesIO:
    """Создаёт мягкую градиентоподобную заглушку с текстом."""
    bg = random.choice(PALETTE)
    image = Image.new("RGB", (width, height), color=bg)
    draw = ImageDraw.Draw(image)

    # Простая имитация градиента.
    for y in range(height):
        alpha = int(20 * (y / height))
        draw.line([(0, y), (width, y)], fill=(bg[0], bg[1], bg[2]))
        if y % 6 == 0:
            draw.line([(0, y), (width, y)], fill=(min(255, bg[0] + alpha), min(255, bg[1] + alpha), min(255, bg[2] + alpha)))

    if label:
        try:
            font = ImageFont.truetype("DejaVuSans-Bold.ttf", size=max(20, height // 8))
        except Exception:
            font = ImageFont.load_default()
        text = label[:40]
        bbox = draw.textbbox((0, 0), text, font=font)
        w = bbox[2] - bbox[0]
        h = bbox[3] - bbox[1]
        draw.text(((width - w) / 2, (height - h) / 2), text, fill=(255, 255, 255), font=font)

    buf = BytesIO()
    image.save(buf, format="JPEG", quality=85)
    buf.seek(0)
    return buf


# ---------------------------------------------------------------------------
# Демо-товары по категориям
# ---------------------------------------------------------------------------

PRODUCT_BLUEPRINT: dict[str, list[tuple[str, str, int, int, str]]] = {
    # root_title: [(title, short, retail, wholesale, unit)]
    "Сухофрукты": [
        ("Курага отборная Узбекистан", "Крупная, мясистая, без сахара", 4500, 3800, ProductUnit.KG),
        ("Чернослив с косточкой", "Натуральная сушка, кисло-сладкий", 2800, 2300, ProductUnit.KG),
        ("Финики Медджул Premium", "Сочные, карамельные, крупный калибр", 5900, 4900, ProductUnit.KG),
        ("Изюм голден", "Светлый, сладкий, без косточек", 2200, 1800, ProductUnit.KG),
        ("Инжир сушёный", "Турция, отборный", 4200, 3500, ProductUnit.KG),
    ],
    "Орехи и семечки": [
        ("Грецкий орех очищенный", "Светлая половинка, свежий урожай", 5200, 4400, ProductUnit.KG),
        ("Миндаль сырой", "Калифорния, калибр XL", 5800, 4900, ProductUnit.KG),
        ("Кешью W320", "Жареный, с солью по желанию", 6400, 5400, ProductUnit.KG),
        ("Фундук очищенный", "Турция, крупный", 6900, 5800, ProductUnit.KG),
        ("Фисташки жареные солёные", "Иран, премиум", 7400, 6200, ProductUnit.KG),
    ],
    "Конфеты на развес": [
        ("Конфеты Рошен Ассорти", "Микс шоколадных конфет", 3200, 2600, ProductUnit.KG),
        ("Карамель барбарис", "Классическая карамель", 1100, 900, ProductUnit.KG),
        ("Желейные мишки", "Натуральные соки", 1800, 1500, ProductUnit.KG),
    ],
    "Шоколад и батончики": [
        ("Шоколад горький 72%", "Плитка, без глютена", 1200, 950, ProductUnit.PIECE),
        ("Батончик Snickers 50 г", "Классика", 350, 290, ProductUnit.PIECE),
        ("Шоколадные монетки", "Подарочные", 600, 480, ProductUnit.PACK),
    ],
    "Восточные сладости": [
        ("Халва подсолнечная", "Классическая, рассыпчатая", 1800, 1500, ProductUnit.KG),
        ("Рахат-лукум с орехами", "Азербайджан, традиционный рецепт", 2600, 2100, ProductUnit.KG),
        ("Пахлава медовая", "С грецким орехом", 3400, 2800, ProductUnit.KG),
        ("Козинаки из семечек", "Хрустящие, с мёдом", 1900, 1500, ProductUnit.KG),
    ],
    "Специи и приправы": [
        ("Куркума молотая", "Индия, 100 г", 450, 360, ProductUnit.GRAM_100),
        ("Смесь для плова", "Авторский состав", 520, 420, ProductUnit.GRAM_100),
        ("Чёрный перец горошком", "100 г, отборный", 680, 540, ProductUnit.GRAM_100),
        ("Зира молотая", "Узбекистан, 100 г", 590, 470, ProductUnit.GRAM_100),
    ],
    "Специи на развес": [
        ("Кориандр целый", "Свежий, ароматный", 1400, 1100, ProductUnit.KG),
        ("Паприка копчёная", "Испания, на развес", 2200, 1800, ProductUnit.KG),
    ],
    "Соусы и заправки": [
        ("Соевый соус Kikkoman 250 мл", "Японский классический", 1950, 1600, ProductUnit.BOTTLE),
        ("Острый соус Табаско 60 мл", "США, хит продаж", 2400, 2000, ProductUnit.BOTTLE),
    ],
    "Бакалея": [
        ("Рис басмати 1 кг", "Индия, длиннозёрный", 1600, 1300, ProductUnit.KG),
        ("Макароны Barilla Spaghetti 500 г", "Италия, пшеница твёрдых сортов", 900, 740, ProductUnit.PACK),
        ("Сахар-песок 1 кг", "Классика", 550, 440, ProductUnit.KG),
    ],
    "Азиатские товары": [
        ("Лапша соба 300 г", "Япония, гречневая", 1450, 1150, ProductUnit.PACK),
        ("Водоросли нори 10 листов", "Для суши и роллов", 1200, 960, ProductUnit.PACK),
    ],
    "Напитки и добавки": [
        ("Зелёный чай Сенча 100 г", "Япония, премиум", 2100, 1700, ProductUnit.PACK),
        ("Кофе зерновой Арабика 250 г", "Средняя обжарка", 3400, 2800, ProductUnit.PACK),
        ("Какао-порошок 250 г", "Натуральный, без сахара", 1500, 1200, ProductUnit.PACK),
    ],
    "Печенье, вафли и рулеты": [
        ("Печенье овсяное 500 г", "Классическое", 950, 780, ProductUnit.PACK),
        ("Вафли венские 400 г", "Со сгущёнкой", 1100, 900, ProductUnit.PACK),
    ],
    "Мармелад, зефир и жевательные сладости": [
        ("Мармелад ассорти 1 кг", "Натуральные вкусы", 1800, 1500, ProductUnit.KG),
        ("Зефир ванильный", "Классика, белый", 1600, 1300, ProductUnit.KG),
    ],
    "Коробочные конфеты и наборы": [
        ("Набор конфет «Ассорти» 500 г", "Подарочная упаковка", 4800, 3900, ProductUnit.BOX),
        ("Коробка шоколадных трюфелей", "Премиум", 6200, 5100, ProductUnit.BOX),
    ],
    "Детские сладости": [
        ("Шоколадные яйца с сюрпризом", "Любимые детьми", 420, 340, ProductUnit.PIECE),
    ],
    "Подарочные наборы": [
        ("Подарочный набор «Восточный»", "Халва + рахат-лукум + пахлава", 7500, 6200, ProductUnit.SET),
        ("Подарочный набор «Микс орехов»", "5 видов орехов в корзине", 9200, 7600, ProductUnit.SET),
    ],
}


# ---------------------------------------------------------------------------
# Основная логика
# ---------------------------------------------------------------------------


def reset() -> None:
    print("⚠️  Очищаю существующие данные каталога…")
    ProductImage.objects.all().delete()
    Product.objects.all().delete()
    Category.objects.all().delete()
    Banner.objects.all().delete()


def seed_categories() -> dict[str, Category]:
    root_by_title: dict[str, Category] = {}
    for order, root in enumerate(CATEGORY_TREE, start=1):
        category = Category.objects.create(
            title=root["title"],
            icon=root.get("icon", ""),
            sort_order=order * 10,
            is_active=True,
        )
        img = placeholder_image(400, 400, root["title"])
        category.image.save(f"{category.slug}.jpg", File(img), save=True)
        for idx, child_title in enumerate(root.get("children", []), start=1):
            Category.objects.create(
                parent=category,
                title=child_title,
                sort_order=idx * 10,
                is_active=True,
            )
        root_by_title[root["title"]] = category
        print(f"✓ {root['icon']} {root['title']} (+{len(root.get('children', []))} подкатегорий)")
    return root_by_title


def seed_products(root_by_title: dict[str, Category]) -> None:
    total = 0
    for root_title, items in PRODUCT_BLUEPRINT.items():
        root = root_by_title.get(root_title)
        if not root:
            continue
        subcats = list(root.children.all())
        for (title, short, retail, wholesale, unit) in items:
            subcategory = random.choice(subcats) if subcats else None
            is_sale = random.random() < 0.25
            is_new = random.random() < 0.35
            is_featured = random.random() < 0.2
            old_price = Decimal(str(int(retail * 1.2))) if is_sale else None

            product = Product.objects.create(
                category=root,
                subcategory=subcategory,
                title=title,
                short_description=short,
                description=f"{title}. {short}. Высокое качество, отбор по стандартам магазина.",
                retail_price=Decimal(str(retail)),
                wholesale_price=Decimal(str(wholesale)),
                wholesale_min_qty=random.choice([3, 5, 10]),
                old_price=old_price,
                unit=unit,
                stock=random.randint(0, 120),
                status=ProductStatus.ACTIVE,
                is_featured=is_featured,
                is_new=is_new,
                is_on_sale=is_sale,
                is_popular=random.random() < 0.3,
            )

            # 1–3 изображения
            for j in range(random.randint(1, 3)):
                img = placeholder_image(800, 800, title.split()[0])
                ProductImage.objects.create(
                    product=product,
                    image=File(img, name=f"{product.slug}-{j}.jpg"),
                    is_main=(j == 0),
                    sort_order=j,
                    alt=title,
                )
            total += 1
    print(f"✓ Создано товаров: {total}")


def seed_banners() -> None:
    for i, (title, subtitle) in enumerate(
        [
            ("Сезон сухофруктов", "Курага, финики и чернослив нового урожая"),
            ("Орехи оптом", "Специальные цены при заказе от 5 кг"),
            ("Подарочные наборы", "Соберите свой набор со вкусом"),
        ]
    ):
        img = placeholder_image(1600, 600, title)
        Banner.objects.create(
            title=title,
            subtitle=subtitle,
            sort_order=i,
            is_active=True,
            image=File(img, name=f"banner_{i}.jpg"),
        )
    print("✓ Баннеры созданы")


def main() -> None:
    reset()
    roots = seed_categories()
    seed_products(roots)
    seed_banners()
    print("\n✅ База данных успешно заполнена реальными категориями магазина.")


if __name__ == "__main__":
    main()
