import os
import io
import logging
import asyncio
from contextlib import asynccontextmanager
from PIL import Image
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Request
from fastapi.responses import Response
from fastapi.security import APIKeyHeader
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from rembg import remove, new_session

API_KEY = os.getenv("API_KEY")
if not API_KEY:
    raise RuntimeError("API_KEY no definida")

MAX_FILE_SIZE = 10 * 1024 * 1024
PROCESSING_TIMEOUT = 50

os.environ["OMP_NUM_THREADS"] = "1"
os.environ["OMP_THREAD_LIMIT"] = "1"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("=" * 50)
    logger.info("🟢 REMOVE BACKGROUND SERVICE (rembg)")
    logger.info(f"📡 Escuchando en puerto 10000")
    logger.info(f"⚙️  Endpoint /remove-bg (POST)")
    logger.info("=" * 50)
    logger.info("Inicializando sesión de rembg...")
    session = new_session("u2netp")
    app.state.session = session
    app.state.semaphore = asyncio.Semaphore(1)
    yield
    logger.info("Cerrando servicio...")

app = FastAPI(lifespan=lifespan)

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

api_key_header = APIKeyHeader(name="X-API-Key")

def verify_api_key(api_key: str = Depends(api_key_header)):
    if api_key != API_KEY:
        raise HTTPException(403, "Invalid API Key")

def resize_if_needed(image: Image.Image):
    MAX_DIM = 1024
    if max(image.size) > MAX_DIM:
        image.thumbnail((MAX_DIM, MAX_DIM))
    return image

def process_sync(image_bytes: bytes, session):
    image = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
    image = resize_if_needed(image)
    image = remove(image, session=session)
    output = io.BytesIO()
    image.save(output, format="PNG")
    return output.getvalue()

@app.post("/remove-bg")
@limiter.limit("100/minute")
async def remove_bg(
    request: Request,
    file: UploadFile = File(...),
    _: str = Depends(verify_api_key)
):
    content = await file.read(MAX_FILE_SIZE + 1)
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(413, "Archivo muy grande")
    try:
        async with request.app.state.semaphore:
            result = await asyncio.wait_for(
                asyncio.to_thread(process_sync, content, request.app.state.session),
                timeout=PROCESSING_TIMEOUT
            )
        return Response(result, media_type="image/png")
    except asyncio.TimeoutError:
        raise HTTPException(504, "Timeout")
    except Exception:
        logger.exception("Error procesando imagen")
        raise HTTPException(500, "Error interno")

@app.get("/health")
async def health(_: str = Depends(verify_api_key)):
    return {"status": "ok"}