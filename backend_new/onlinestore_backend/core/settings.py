from pathlib import Path

from onlinestore_backend.core.config import config

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = config.secret_key
DEBUG = config.debug

ALLOWED_HOSTS = config.allowed_hosts or ["*"]

CSRF_TRUSTED_ORIGINS = config.csrf_trusted_origins

INSTALLED_APPS = [
    # UI
    "jazzmin",
    # Default
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # DEPS
    "ninja",
    "corsheaders",
    # LOCAL APPS
    "onlinestore_backend.apps.products",
    "onlinestore_backend.apps.orders",
]

if not DEBUG:
    INSTALLED_APPS += ["storages"]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "onlinestore_backend.core.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "onlinestore_backend.core.wsgi.application"

DATABASES = {
    "default": {
        "ENGINE": config.db.engine,
        "NAME": config.db.name,
        "USER": config.db.user,
        "PASSWORD": config.db.password,
        "HOST": config.db.host,
        "PORT": config.db.port,
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "ru-RU"
TIME_ZONE = "Asia/Almaty"
USE_I18N = True
USE_TZ = True

STATIC_ROOT = BASE_DIR / "static"
STATIC_URL = "static/"

# --- Media storage ---------------------------------------------------------

if DEBUG or not config.aws_s3:
    MEDIA_URL = "/media/"
    MEDIA_ROOT = BASE_DIR / "media"

    STORAGES = {
        "default": {
            "BACKEND": "django.core.files.storage.FileSystemStorage",
            "OPTIONS": {"location": MEDIA_ROOT},
        },
        "staticfiles": {
            "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
        },
    }
else:
    AWS_BUCKET_NAME = config.aws_s3.bucket_name
    AWS_REGION = config.aws_s3.region_name
    AWS_MEDIA_LOCATION = "media"

    MEDIA_URL = f"https://{AWS_BUCKET_NAME}.s3.amazonaws.com/{AWS_MEDIA_LOCATION}/"

    STORAGES = {
        "default": {
            "BACKEND": "storages.backends.s3boto3.S3Boto3Storage",
            "OPTIONS": {
                "access_key": config.aws_s3.access_key_id,
                "secret_key": config.aws_s3.secret_access_key,
                "bucket_name": AWS_BUCKET_NAME,
                "region_name": AWS_REGION,
                "location": AWS_MEDIA_LOCATION,
                "custom_domain": f"{AWS_BUCKET_NAME}.s3.amazonaws.com",
                "file_overwrite": False,
                "querystring_auth": False,
                "object_parameters": {"CacheControl": "max-age=86400"},
            },
        },
        "staticfiles": {
            "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
        },
    }

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# --- CORS ------------------------------------------------------------------

if DEBUG:
    CORS_ALLOW_ALL_ORIGINS = True
else:
    CORS_ALLOW_ALL_ORIGINS = False
    CORS_ALLOWED_ORIGINS = config.cors_allowed_origins or []
CORS_ALLOW_CREDENTIALS = True


# --- Jazzmin (админ-тема) --------------------------------------------------

JAZZMIN_SETTINGS = {
    "site_title": "Batina Market",
    "site_header": "Batina Market",
    "site_brand": "🥜 Batina",
    "welcome_sign": "Добро пожаловать в панель управления",
    "copyright": "Batina Market",

    "search_model": [
        "products.Product",
        "products.Category",
        "orders.Order",
    ],

    "topmenu_links": [
        {"name": "🌐 Открыть сайт", "url": "http://localhost:3000", "new_window": True},
        {"model": "auth.user"},
    ],

    "show_sidebar": True,
    "navigation_expanded": True,
    "order_with_respect_to": [
        "products.product",
        "products.category",
        "products.banner",
        "orders.order",
        "auth",
    ],

    "icons": {
        "auth":              "fas fa-user-shield",
        "auth.user":         "fas fa-user",
        "auth.group":        "fas fa-users",
        "products":          "fas fa-store",
        "products.product":  "fas fa-box-open",
        "products.category": "fas fa-sitemap",
        "products.banner":   "fas fa-images",
        "orders":            "fas fa-receipt",
        "orders.order":      "fas fa-shopping-bag",
    },
    "default_icon_parents": "fas fa-chevron-circle-right",
    "default_icon_children": "fas fa-circle",

    "changeform_format": "horizontal_tabs",
    "changeform_format_overrides": {
        "auth.user": "collapsible",
        "auth.group": "vertical_tabs",
    },

    "related_modal_active": True,
    "show_ui_builder": False,
    "language_chooser": False,
    "custom_css": "admin_extra.css",
}

JAZZMIN_UI_TWEAKS = {
    "navbar_small_text": False,
    "footer_small_text": True,
    "body_small_text": False,
    "brand_small_text": False,

    "brand_colour": "navbar-dark",
    "accent": "accent-warning",
    "navbar": "navbar-dark",
    "no_navbar_border": True,
    "navbar_fixed": True,

    "sidebar_fixed": True,
    "sidebar": "sidebar-dark-warning",
    "sidebar_nav_small_text": False,
    "sidebar_disable_expand": False,
    "sidebar_nav_child_indent": True,
    "sidebar_nav_compact_style": False,
    "sidebar_nav_legacy_style": False,
    "sidebar_nav_flat_style": False,

    "theme": "darkly",
    "dark_mode_theme": "darkly",

    "button_classes": {
        "primary":   "btn-warning",
        "secondary": "btn-secondary",
        "info":      "btn-info",
        "warning":   "btn-warning",
        "danger":    "btn-danger",
        "success":   "btn-success",
    },

    "actions_sticky_top": True,
}
