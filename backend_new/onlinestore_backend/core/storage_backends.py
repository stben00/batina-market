from django.conf import settings
from storages.backends.s3boto3 import S3Boto3Storage


class MediaStorage(S3Boto3Storage):
    """S3 backend для media-файлов.

    Значения берутся из settings.STORAGES["default"]["OPTIONS"], но оставляем
    сабкласс как точку расширения (кэш, подпись ссылок и т.д.).
    """

    default_acl = "public-read"
    file_overwrite = False
    querystring_auth = False

    @property
    def location(self) -> str:
        return settings.STORAGES["default"]["OPTIONS"].get("location", "media")

    @property
    def custom_domain(self) -> str:
        return settings.STORAGES["default"]["OPTIONS"].get("custom_domain", "")
