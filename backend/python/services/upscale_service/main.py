import os
import io
import logging
import asyncio
from contextlib import asynccontextmanager
from typing import Dict

import torch
import numpy as np
import cv2
from PIL import Image
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Request
from fastapi.responses import Response
from fastapi.security import APIKeyHeader
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from realesrgan import RealESRGANer
from basicsr.archs.rrdbnet_arch import RRDBNet
from realesrgan.archs.srvgg_arch import SRVGGNetCompact
from basicsr.utils.download_util import load_file_from_url

API_KEY = os.getenv("API_KEY")
if not API_KEY:
    raise RuntimeError("API_KEY no definida")

MAX_FILE_SIZE = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp", ".bmp")
PROCESSING_TIMEOUT = 200
MODEL_DIR = "weights/realesrgan"
os.makedirs(MODEL_DIR, exist_ok=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

torch.set_num_threads(1)

def load_model(scale: int):
    device = torch.device("cpu")
    if scale == 2:
        path = os.path.join(MODEL_DIR, "RealESRGAN_x2plus.pth")
        if not os.path.exists(path):
            path = load_file_from_url(
                "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.1/RealESRGAN_x2plus.pth",
                model_dir=MODEL_DIR
            )
        model = RRDBNet(
            num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32, scale=2
        )
    elif scale == 4:
        path = os.path.join(MODEL_DIR, "realesr-general-x4v3.pth")
        if not os.path.exists(path):
            path = load_file_from_url(
                "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth",
                model_dir=MODEL_DIR
            )
        model = SRVGGNetCompact(
            num_in_ch=3, num_out_ch=3, num_feat=64, num_conv=32, upscale=4, act_type='prelu'
        )
    else:
        raise ValueError("Escala no soportada")
    return RealESRGANer(scale=scale, model_path=path, model=model, device=device, half=False)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("=" * 50)
    logger.info("🟢 UPSCALE SERVICE (Real-ESRGAN)")
    logger.info(f"📡 Escuchando en puerto 10000")
    logger.info(f"⚙️  Endpoint /upscale (POST) con escala 2 o 4")
    logger.info("=" * 50)
    logger.info("Cargando modelos...")
    app.state.models = {
        2: load_model(2),
        4: load_model(4)
    }
    logger.info("Modelos cargados correctamente")
    yield

app = FastAPI(lifespan=lifespan)

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

api_key_header = APIKeyHeader(name="X-API-Key")

def verify_api_key(api_key: str = Depends(api_key_header)):
    if api_key != API_KEY:
        raise HTTPException(403, "Invalid API Key")

def process_sync(image_bytes, scale, models):
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image.thumbnail((1024, 1024))
    img = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
    model = models.get(scale)
    if not model:
        raise ValueError("Escala no soportada")
    img, _ = model.enhance(img, outscale=scale)
    success, buffer = cv2.imencode(".png", img)
    if not success:
        raise RuntimeError("Error codificando")
    return buffer.tobytes()

@app.post("/upscale")
@limiter.limit("10/minute")
async def upscale(
    request: Request,
    file: UploadFile = File(...),
    scale: int = 2,
    _: str = Depends(verify_api_key)
):
    filename = file.filename or "image"
    if not filename.lower().endswith(ALLOWED_EXTENSIONS):
        raise HTTPException(400, "Formato no soportado")
    content = await file.read(MAX_FILE_SIZE + 1)
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(413, "Archivo muy grande")
    try:
        result = await asyncio.wait_for(
            asyncio.to_thread(process_sync, content, scale, request.app.state.models),
            timeout=PROCESSING_TIMEOUT
        )
        return Response(result, media_type="image/png")
    except asyncio.TimeoutError:
        logger.warning("Timeout procesando imagen")
        raise HTTPException(504, "Timeout")
    except Exception as e:
        logger.exception("Error procesando imagen")
        raise HTTPException(500, "Error interno")

@app.get("/health")
async def health():
    return {"status": "ok"}