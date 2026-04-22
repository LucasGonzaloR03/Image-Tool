# 🏗️ Arquitectura del Proyecto

## Descripción General

Image Tool es una arquitectura de **microservicios** donde cada componente tiene una responsabilidad específica:

```
┌─────────────────────┐
│   React Frontend    │
│   (Puerto 80/5173)  │
└──────────────┬──────┘
               │
               │ HTTP/REST
               ▼
┌──────────────────────────────────┐
│   Node.js Express Backend        │
│   (Puerto 3001)                  │
│  - Router principal              │
│  - Manejo de archivos            │
│  - Validación de requests        │
└──────────────┬───────────────────┘
               │
               │ HTTP/REST
               ▼
    ┌──────────────────────┐
    │  Python API Gateway  │
    │  (Puerto 8000)       │
    │ - Orquestación       │
    │ - Rate limiting      │
    └──┬─────────────────┬─┘
       │                 │
       ▼                 ▼
 ┌─────────────┐   ┌──────────────┐
 │  RemoveBG   │   │   RealESRGAN │
 │  Service    │   │   Service    │
 │(Puerto 10000)  │(Puerto 10000) │
 └─────────────┘   └──────────────┘
```

## Componentes

### 1. Frontend (React + TypeScript + Chakra UI)
**Localización:** `/frontend`

**Responsabilidades:**
- Interfaz de usuario interactiva
- Carga y preview de imágenes
- Formularios de configuración (tamaño, formato, calidad)
- Descarga de imágenes procesadas
- Validación en el lado del cliente

**Tecnologías:**
- React 19.x con TypeScript
- Chakra UI para componentes
- Framer Motion para animaciones
- Vite como bundler

**Flujo:**
1. Usuario carga imagen
2. Frontend valida el archivo
3. Envía a `/api/images/process`
4. Recibe imagen procesada
5. Permite descargar o procesar más

---

### 2. Backend Node.js (Express)
**Localización:** `/backend/node`

**Responsabilidades:**
- API REST principal
- Enrutamiento de requests
- Procesamiento básico de imágenes (Sharp)
- Orquestación con servicios Python
- Gestión de sesiones y autenticación
- Servir archivos estáticos

**Puertos:**
- `3001`: API
- `3002`: WebSocket (comunicación en tiempo real)

**Dependencias Clave:**
- **Express**: Framework web
- **Sharp**: Procesamiento de imágenes (redimensionamiento rápido)
- **Multer**: Carga de archivos multipart
- **Axios**: Llamadas HTTP a servicios Python
- **Archiver**: Creación de ZIP para descargas en lote

**Endpoints Principales:**
```
POST /api/images/resize       - Redimensiona imagen
POST /api/images/convert      - Cambia formato (JPG/PNG/WebP)
POST /api/images/process      - Procesamiento completo
POST /api/images/upscale      - Llama al servicio Python
POST /api/images/remove-bg    - Llama al servicio Python
GET  /api/images/:id          - Obtiene info de imagen
```

---

### 3. API Gateway Python (FastAPI)
**Localización:** `/backend/python/api_gateway`

**Responsabilidades:**
- Enrutador central de servicios Python
- Rate limiting y throttling
- Validación de autenticación
- Orquestación de múltiples servicios
- Documentación automática (Swagger)

**Puerto:** `8000`

**Flujo:**
1. Recibe requests del Node.js backend
2. Valida API key
3. Enruta a servicio correcto
4. Maneja timeouts y errores
5. Retorna resultado al Node.js

---

### 4. RemoveBG Service (Python)
**Localización:** `/backend/python/services/removebg_service`

**Responsabilidades:**
- Remoción inteligente de fondos
- Procesamiento de imágenes PNG
- Modelo basado en IA (ONNX Runtime)

**Puerto:** `10000` (interno), `10002` (expuesto)

**Tecnologías:**
- **rembg**: Biblioteca de remoción de fondos
- **ONNX Runtime**: Ejecución optimizada de modelos
- **Pillow/NumPy**: Procesamiento de arrays de imagen

**Entrada:**
- Imagen en cualquier formato (convertida a PNG)

**Salida:**
- Imagen PNG con fondo transparente

---

### 5. RealESRGAN Service (Python)
**Localización:** `/backend/python/services/upscale_service`

**Responsabilidades:**
- Upscaling (ampliación) de imágenes
- Mejora de calidad
- Modelos x2 y x4

**Puerto:** `10000` (interno), `10001` (expuesto)

**Tecnologías:**
- **RealESRGAN**: Modelo de upscaling basado en IA
- **GFPGan**: Mejora de faces
- **OpenCV**: Procesamiento de visión
- **BasicSR**: Framework de super-resolución

**Parámetros:**
- Scale: 2x o 4x
- Tile size: Procesamiento por tiles para evitar OOM

---

## Flujo de Datos

### Caso 1: Convertir PNG → WebP con RemoveBG

```
Frontend
   │
   ├─ POST /api/images/process
   │  {
   │    file: <PNG>,
   │    format: "webp",
   │    removeBackground: true,
   │    quality: 80
   │  }
   │
   ▼
Node.js Backend
   │
   ├─ Valida archivo con Multer
   ├─ POST http://localhost:8000/process
   │  {
   │    serviceType: "remove-bg",
   │    format: "webp",
   │    quality: 80
   │  }
   │
   ▼
API Gateway
   │
   ├─ Valida API key
   ├─ POST http://removebg_service:10000/remove-bg
   │
   ▼
RemoveBG Service
   │
   ├─ Carga modelo ONNX
   ├─ Procesa imagen
   ├─ Retorna PNG transparente
   │
   ▼
API Gateway
   │
   ├─ Recibe PNG
   ├─ Convierte a WebP (Sharp en Node.js)
   │
   ▼
Node.js Backend
   │
   ├─ Almacena temporalmente
   ├─ Retorna imagen al frontend
   │
   ▼
Frontend
   │
   └─ Muestra preview y opción de descargar
```

### Caso 2: Upscale 4x con RealESRGAN

```
Frontend
   │
   ├─ POST /api/images/process
   │  {
   │    file: <JPG>,
   │    upscale: true,
   │    upscaleModel: "x4"
   │  }
   │
   ▼
Node.js Backend
   │
   ├─ POST http://localhost:8000/process
   │  {
   │    serviceType: "upscale",
   │    scale: 4
   │  }
   │
   ▼
API Gateway
   │
   ├─ POST http://upscale_service:10000/upscale
   │
   ▼
RealESRGAN Service
   │
   ├─ Carga modelo 4x
   ├─ Procesa por tiles (4096px default)
   ├─ Retorna imagen ampliada
   │
   ▼
API Gateway
   │
   ├─ Retorna imagen
   │
   ▼
Node.js Backend
   │
   ├─ Retorna al frontend
   │
   ▼
Frontend
   └─ Muestra resultado
```

---

## Comunicación Inter-Servicios

### Node.js ↔ API Gateway
```
Cliente: Node.js Backend
Header: Authorization: Bearer {PYTHON_GATEWAY_API_KEY}
URL: http://api_gateway:8000/process
Método: POST
Body: JSON multipart formdata
```

### API Gateway ↔ RemoveBG/Upscale
```
Cliente: API Gateway
Header: Authorization: Bearer {SERVICE_API_KEY}
URL: http://{service}:10000/{endpoint}
Método: POST
Body: Binary image data
```

---

## Escalabilidad y Optimizaciones

### Current Setup (Docker Compose)
- Un contenedor de cada servicio
- Perfecta para desarrollo y pruebas

### Posibles mejoras para producción:
1. **Replicas** de servicios Python con load balancing
2. **Redis** para caching de imágenes procesadas
3. **Message Broker** (RabbitMQ) para procesamiento async
4. **CDN** para servir imágenes estáticas
5. **Kubernetes** para orquestación

---

## Manejo de Errores

Cada servicio implementa:
- Rate limiting (slowapi en Python)
- Validación de entrada
- Manejo de timeouts
- Logs detallados
- Responses HTTP estándar

```json
{
  "error": "Image too large",
  "detail": "Maximum size is 50MB",
  "status": 400,
  "timestamp": "2024-04-20T10:30:00Z"
}
```

---

## Variables de Entorno Críticas

| Variable | Uso | Servicio |
|----------|-----|---------|
| `NODE_API_KEY` | Autenticación | Node.js |
| `PYTHON_GATEWAY_API_KEY` | Node ↔ Gateway | Node.js, API Gateway |
| `GATEWAY_API_KEY` | Validación | API Gateway |
| `UPSCALE_API_KEY` | Validación | Upscale Service |
| `REMOVEBG_API_KEY` | Validación | RemoveBG Service |

---

## Performance Benchmarks (Aproximado)

| Operación | Tiempo | Formato |
|-----------|--------|---------|
| Resize 4000x3000 → 1024x768 | 200ms | JPG/PNG |
| Convert JPG → WebP | 150ms | WebP |
| RemoveBG (5MP) | 2-3s | PNG |
| Upscale x2 (2MP) | 4-5s | JPG/PNG |
| Upscale x4 (2MP) | 15-20s | JPG/PNG |

**Nota:** Los tiempos varían según hardware y tamaño de imagen.
