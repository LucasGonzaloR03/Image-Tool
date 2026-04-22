FROM python:3.10-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV OMP_NUM_THREADS=1
ENV MKL_NUM_THREADS=1

RUN apt-get update && apt-get install -y \
    build-essential \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copiar requirements.txt
COPY requirements.txt .

RUN pip install --upgrade pip setuptools wheel

# Instalar PyTorch CPU
RUN pip install --no-cache-dir \
    torch==2.1.2+cpu \
    torchvision==0.16.2+cpu \
    --index-url https://download.pytorch.org/whl/cpu

# Instalar resto de dependencias
RUN pip install --no-cache-dir -r requirements.txt

# Copiar todo el código del servicio (incluye fix_imports.py)
COPY . .

# Ejecutar fix_imports (si falla, no detiene el build)
RUN python fix_imports.py || true

# Descarga de modelos (opcional, ya lo hace el código al iniciar)
# RUN python -c "from basicsr.utils.download_util import load_file_from_url; ..."

EXPOSE 10000

CMD gunicorn main:app -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:${PORT:-10000} --workers 1 --timeout 120