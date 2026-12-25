FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_FROZEN=1 \
    UV_NO_DEV=1 \
    UV_NO_SYNC=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    UV_CACHE_DIR=/tmp/uv-cache \
    PATH="/app/.venv/bin:$PATH"

# Pasang uv dari image resmi Astral
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /usr/local/bin/

WORKDIR /app

# Instal dependensi Python dari pyproject.toml & uv.lock
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project --python /usr/local/bin/python \
    && rm -rf /tmp/uv-cache

# Salin kode backend
COPY . .

# Buat user non-root & siapkan folder staticfiles, media, dan cache uv agar writable oleh appuser
RUN addgroup --system app && adduser --system --ingroup app appuser \
    && mkdir -p /app/staticfiles /app/media /tmp/uv-cache \
    && SECRET_KEY=collectstatic-build-only DEBUG=False python manage.py collectstatic --noinput \
    && chown -R appuser:app /app /tmp/uv-cache

USER appuser

ENV PORT=8000
EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 120"]
