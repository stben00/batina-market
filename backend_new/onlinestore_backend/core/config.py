from __future__ import annotations

import os

import yaml
from pydantic_settings import BaseSettings


class DBConfig(BaseSettings):
    engine: str | None = None
    host: str | None = None
    port: int | None = None
    name: str
    user: str | None = None
    password: str | None = None


class AWSS3Config(BaseSettings):
    access_key_id: str
    secret_access_key: str
    bucket_name: str
    region_name: str


class TelegramConfig(BaseSettings):
    token: str
    chat_id: int


class Config(BaseSettings):
    debug: bool = False
    secret_key: str
    allowed_hosts: list[str] = ["*"]
    csrf_trusted_origins: list[str] = []
    cors_allowed_origins: list[str] = []

    db: DBConfig
    aws_s3: AWSS3Config | None = None
    telegram: TelegramConfig | None = None


def get_config() -> Config:
    path = os.environ.get("BACKEND_CONFIG_PATH")
    if not path:
        raise RuntimeError(
            "Не задана переменная окружения BACKEND_CONFIG_PATH. "
            "Укажите путь к config.yaml (пример: config.example.yaml)."
        )
    with open(path) as f:
        config_dict = yaml.safe_load(f) or {}
    return Config(**config_dict)


config = get_config()
