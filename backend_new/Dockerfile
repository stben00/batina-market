# Включаем BuildKit кэширование
ARG BUILDKIT_INLINE_CACHE=1

FROM --platform=linux/amd64 python:3.12-slim as python-base

ENV PYTHONUNBUFFERED 1

# Установка системных зависимостей с кешем apt
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt,sharing=locked \
    apt-get update && \
    apt-get install -y curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /backend
ENV PATH=/root/.local/bin:$PATH
ENV PYTHONPATH=/backend:$PYTHONPATH

# Установка pip и poetry с кешем pip
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --upgrade pip==23.3.2 setuptools==69.5.1 wheel==0.43.0 virtualenv==20.26.1 && \
    pip install poetry==2.1.2 && \
    poetry config virtualenvs.create false

# Установка зависимостей проекта с кешем poetry
COPY pyproject.toml .
COPY poetry.lock .
RUN --mount=type=cache,target=/root/.cache/pypoetry \
    poetry install --no-cache --no-root

COPY onlinestore_backend/ onlinestore_backend/

FROM --platform=linux/amd64 python-base as python-test

# Проверка кода и запуск тестов с кешем poetry
RUN --mount=type=cache,target=/root/.cache/pypoetry \
    ruff check . && \
    ruff format --check --diff . && \
    isort --check --diff -vvv . && \
    docformatter --in-place .

FROM --platform=linux/amd64 python-base as python-prod

COPY deploy deploy

# Установка только основных зависимостей с кешем poetry
RUN --mount=type=cache,target=/root/.cache/pypoetry \
    poetry install --only main --no-root

CMD ["sh", "/backend/deploy/django-entrypoint.sh"]