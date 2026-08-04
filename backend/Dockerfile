# Python 3.12 — TensorFlow 2.18 has no 3.13 wheels.
FROM python:3.12-slim

WORKDIR /app

# curl: used by the compose healthcheck against /healthz.
# Nothing here needs libgl1/libglib2.0 — image decoding is Pillow, not OpenCV.
RUN apt-get update && \
    apt-get install -y --no-install-recommends curl && \
    rm -rf /var/lib/apt/lists/*

# Install deps before copying app code so this layer caches and only rebuilds
# when requirements.txt changes.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Bake the weights into the image rather than fetching on boot — a cold start
# that downloads 183MB before serving will trip most platforms' health checks.
RUN chmod +x scripts/download_models.sh && ./scripts/download_models.sh

# Hugging Face Spaces runs containers as uid 1000, so /app and the SQLite dir
# have to be writable by it. Harmless everywhere else.
RUN useradd -m -u 1000 appuser && \
    mkdir -p /app/data && \
    chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

# Bind $PORT when the platform injects one (Render, Railway, Fly), else 8000.
# Shell form so the variable actually expands.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
