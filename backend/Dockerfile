# Use Python 3.12 explicitly
FROM python:3.12-slim

# Set working directory
WORKDIR /app

# Install system dependencies OpenCV needs
# cv2 requires libgl1 and libglib2.0 for image processing
RUN apt-get clean && \
    rm -rf /var/lib/apt/lists/* && \
    apt-get update --fix-missing && \
    apt-get install -y --no-install-recommends \
        libgl1 \
        libglib2.0-0 \
        curl \
		wget \
    && rm -rf /var/lib/apt/lists/*

# Copy and install Python dependencies first
# Doing this before copying app code means Docker caches this layer
# and only reinstalls when requirements.txt changes, not on every code change
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Download model files at build time
RUN chmod +x scripts/download_models.sh && ./scripts/download_models.sh

# Expose the port FastAPI runs on
EXPOSE 8000

# Start the server
# Use 0.0.0.0 so the container accepts connections from outside
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]