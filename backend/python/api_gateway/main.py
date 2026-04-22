import os
import logging
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Request
from fastapi.responses import Response
from fastapi.security import APIKeyHeader
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

API_KEY = os.getenv("GATEWAY_API_KEY", "default-change-me")
UPSCALE_URL = os.getenv("UPSCALE_SERVICE_URL", "http://upscale_service:10000/upscale")
REMOVEBG_URL = os.getenv("REMOVEBG_SERVICE_URL", "http://removebg_service:10000/remove-bg")
UPSCALE_KEY = os.getenv("UPSCALE_API_KEY")
REMOVEBG_KEY = os.getenv("REMOVEBG_API_KEY")
MAX_SIZE = 10 * 1024 * 1024
TIMEOUT = 300

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("=" * 50)
    logger.info("🟢 API GATEWAY - Image Toolkit")
    logger.info(f"📡 Escuchando en: http://0.0.0.0:8000")
    logger.info(f"📚 Health check: http://0.0.0.0:8000/health")
    logger.info(f"⚙️  Endpoint POST /process")
    logger.info("=" * 50)
    app.state.client = httpx.AsyncClient(timeout=TIMEOUT)
    yield
    # Shutdown
    await app.state.client.aclose()

app = FastAPI(lifespan=lifespan)

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

api_key_header = APIKeyHeader(name="X-API-Key")

def verify_api_key(api_key: str = Depends(api_key_header)):
    if api_key != API_KEY:
        raise HTTPException(403, "Invalid API Key")

async def call_upscale(client, image_bytes, scale):
    files = {"file": ("img.png", image_bytes, "image/png")}
    headers = {"X-API-Key": UPSCALE_KEY} if UPSCALE_KEY else {}
    resp = await client.post(UPSCALE_URL, params={"scale": scale}, files=files, headers=headers)
    resp.raise_for_status()
    return resp.content

async def call_removebg(client, image_bytes):
    files = {"file": ("img.png", image_bytes, "image/png")}
    headers = {"X-API-Key": REMOVEBG_KEY} if REMOVEBG_KEY else {}
    resp = await client.post(REMOVEBG_URL, files=files, headers=headers)
    resp.raise_for_status()
    return resp.content

@app.post("/process")
@limiter.limit("20/minute")
async def process(
    request: Request,
    file: UploadFile = File(...),
    scale: int = 2,
    enhance: bool = False,
    remove_bg_flag: bool = False,
    _ = Depends(verify_api_key)
):
    content = await file.read(MAX_SIZE + 1)
    if len(content) > MAX_SIZE:
        raise HTTPException(413, "Archivo demasiado grande")

    try:
        img = content
        if enhance:
            logger.info(f"Upscale x{scale}")
            img = await call_upscale(request.app.state.client, img, scale)
        if remove_bg_flag:
            logger.info("Remove background")
            img = await call_removebg(request.app.state.client, img)
        return Response(img, media_type="image/png")
    except httpx.HTTPStatusError as e:
        logger.error(f"Error interno: {e.response.status_code}")
        raise HTTPException(502, "Error en servicio interno")
    except Exception as e:
        logger.exception("Error inesperado")
        raise HTTPException(500, "Error interno")

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/status")
async def status(_ = Depends(verify_api_key)):
    services = {
        "gateway": {"url": "http://api_gateway:8000", "status": "ok"},
        "upscale": {"url": UPSCALE_URL, "status": "unknown"},
        "removebg": {"url": REMOVEBG_URL, "status": "unknown"},
        "backend_node": {"url": os.getenv("BACKEND_NODE_URL", "http://backend-node:3001"), "status": "unknown"}
    }
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(UPSCALE_URL.replace("/upscale", "/health"), timeout=2)
            services["upscale"]["status"] = "ok" if resp.status_code == 200 else "error"
        except:
            services["upscale"]["status"] = "unreachable"
        
        try:
            resp = await client.get(REMOVEBG_URL.replace("/remove-bg", "/health"), timeout=2)
            services["removebg"]["status"] = "ok" if resp.status_code == 200 else "error"
        except:
            services["removebg"]["status"] = "unreachable"
        
        try:
            resp = await client.get(services["backend_node"]["url"] + "/api-docs", timeout=2)
            services["backend_node"]["status"] = "ok" if resp.status_code == 200 else "error"
        except:
            services["backend_node"]["status"] = "unreachable"
    
    return services