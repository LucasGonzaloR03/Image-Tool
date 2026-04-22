# Image ToolKit🖼️

Una aplicación full-stack moderna para procesamiento y edición de imágenes con capacidades avanzadas de redimensionamiento, cambio de formato, remoción de fondo y mejora de calidad.

## 📋 Características

- **Redimensionamiento de imágenes** - Ajusta el tamaño de tus imágenes fácilmente
- **Conversión de formatos** - Convierte entre JPG, PNG y WebP
- **Remoción de fondo (PNG)** - Elimina el fondo de las imágenes en formato PNG usando RemoveBG
- **Control de calidad** - Ajusta la calidad de compresión para JPG y WebP mediante slider
- **Mejora de calidad/Upscaling** - Amplía tus imágenes utilizando RealESRGAN con modelos x2 o x4
- **Interfaz intuitiva** - Diseño responsivo y fácil de usar
- **Descarga en lote** - Descarga múltiples imágenes procesadas como archivo ZIP

## 🛠️ Stack Tecnológico

### Frontend
- **React** 19.x - Biblioteca UI
- **TypeScript** - Tipado estático
- **Chakra UI** - Componentes UI accesibles
- **Vite** - Build tool rápido
- **Framer Motion** - Animaciones suaves

### Backend Principal (Node.js)
- **Express** 5.x - Framework web
- **Sharp** - Procesamiento de imágenes optimizado
- **Multer** - Manejo de cargas de archivos
- **Axios** - Cliente HTTP
- **Cloudinary** - Almacenamiento en la nube (opcional)
- **WebSocket** - Comunicación en tiempo real

### Backend Secundario (Python)
- **FastAPI** - Framework web de alto rendimiento
- **RemoveBG** - Remoción inteligente de fondos
- **RealESRGAN** - Upscaling y mejora de calidad de imágenes
- **Pillow/OpenCV** - Procesamiento de imágenes
- **ONNX Runtime** - Optimización de modelos de IA

## 📁 Estructura del Proyecto

```
image-tool/
├── frontend/                 # Aplicación React + TypeScript
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── nginx.conf
├── backend/
│   ├── node/                 # Backend principal (Express)
│   │   ├── index.js
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── node_modules/
│   └── python/               # Backend secundario (Python)
│       ├── api_gateway/      # Gateway que orquesta los servicios
│       │   ├── main.py
│       │   ├── requirements.txt
│       │   └── Dockerfile
│       └── services/
│           ├── upscale_service/    # Servicio de upscaling
│           │   ├── main.py
│           │   ├── requirements.txt
│           │   └── Dockerfile
│           └── removebg_service/   # Servicio de remoción de fondo
│               ├── main.py
│               ├── requirements.txt
│               └── Dockerfile
├── docker-compose.yml        # Orquestación de contenedores
├── .env                      # Variables de entorno
└── README.md                 # Este archivo
```

## 📦 Requisitos Previos

### Para ejecutar con Docker
- **Docker** >= 20.10
- **Docker Compose** >= 1.29

### Para ejecutar localmente
- **Node.js** >= 18.x
- **npm** >= 9.x
- **Python** >= 3.10
- **pip** >= 23.x
- Sistemas operativos soportados: **Windows**, **macOS**, **Linux**

## 🚀 Instalación y Ejecución

### Opción 1: Con Docker Compose (Recomendado) 🐳

La forma más rápida y sencilla de ejecutar toda la aplicación.

#### Paso 1: Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/image-tool.git
cd image-tool
```

#### Paso 2: Configurar variables de entorno
```bash
# Las variables de entorno ya están configuradas en .env
# Si necesitas cambiarlas, edita el archivo .env
```

#### Paso 3: Construir e iniciar los contenedores
```bash
docker-compose up -d
```

El sistema tardará unos minutos en la primera ejecución mientras construye las imágenes.

#### Paso 4: Acceder a la aplicación
- **Frontend**: http://localhost
- **Backend API (Node.js)**: http://localhost:3001
- **API Gateway (Python)**: http://localhost:8000
- **Docs API Gateway**: http://localhost:8000/docs

#### Detener los contenedores
```bash
docker-compose down
```

#### Ver logs de los contenedores
```bash
# Todos los servicios
docker-compose logs -f

# Servicio específico
docker-compose logs -f backend-node
docker-compose logs -f api_gateway
```

---

### Opción 2: Instalación Local 💻

Ejecuta todos los servicios en tu máquina local.

#### 2.1 Backend Node.js

```bash
# Navegar a la carpeta del backend
cd backend/node

# Instalar dependencias
npm install

# Configurar variables de entorno (opcional, usa las del .env)
# El archivo .env debe estar en la raíz del proyecto

# Iniciar el servidor
npm start

# El servidor Node.js se ejecutará en http://localhost:3001
```

#### 2.2 Servicios Python

Abre otra terminal para ejecutar los servicios Python.

**Requisito previo**: Debes tener Python 3.10+ instalado.

```bash
# Instalar dependencias del sistema (solo para Linux/macOS):
# Para RemoveBG en sistemas Unix:
# sudo apt-get install libsm6 libxext6 libxrender-dev

# 2.2.1 Servicio de Remoción de Fondo
cd backend/python/services/removebg_service

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# En Windows:
venv\Scripts\activate
# En macOS/Linux:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Iniciar servicio (puerto 10002)
uvicorn main:app --host 0.0.0.0 --port 10000

# En otra terminal, repetir para el servicio de upscaling:
```

```bash
# 2.2.2 Servicio de Upscaling (otra terminal)
cd backend/python/services/upscale_service

python -m venv venv

# Activar entorno virtual
# En Windows:
venv\Scripts\activate
# En macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt

# Iniciar servicio (puerto 10001)
uvicorn main:app --host 0.0.0.0 --port 10000
```

```bash
# 2.2.3 API Gateway (otra terminal)
cd backend/python/api_gateway

python -m venv venv

# Activar entorno virtual
# En Windows:
venv\Scripts\activate
# En macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt

# Iniciar gateway (puerto 8000)
uvicorn main:app --host 0.0.0.0 --port 8000
```

#### 2.3 Frontend React

```bash
# En otra terminal, navegar a la carpeta del frontend
cd frontend

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# La aplicación estará disponible en http://localhost:5173
```

---

## 🔐 Configuración de Variables de Entorno

El proyecto utiliza un archivo `.env` en la raíz para almacenar variables de entorno. Consulta el archivo `.env.example` (si existe) o crea uno con las siguientes variables:

```env
# Node.js Backend
NODE_API_KEY=tu_clave_api_node

# Python Gateway
PYTHON_GATEWAY_API_KEY=tu_clave_api_gateway
GATEWAY_API_KEY=tu_clave_gateway

# Servicios Python
UPSCALE_API_KEY=tu_clave_upscale
REMOVEBG_API_KEY=tu_clave_removebg

# Cloudinary (opcional, para almacenamiento en la nube)
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

## 📡 API Endpoints Principales

### Backend Node.js (Puerto 3001)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/upload` | Redimensionar imagen, Convertir formato de imagen, Eliminar fondo, etc. |
| `GET` | `/api/download/:jobId` | Descargar el zip con las imagenes |
| `GET` | `/api-docs` | swagger |


### API Gateway Python (Puerto 8000)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/process` | Procesar solicitudes de los servicios Python |
| `POST` | `/remove-bg` | Remover fondo de imagen |
| `POST` | `/upscale` | Mejorar/ampliar imagen |
| `GET` | `/docs` | Documentación interactiva (Swagger) |

## 🔧 Troubleshooting

### Docker Compose
```bash
# Error de puertos en uso
# Solución: Cambiar los puertos en docker-compose.yml o detener otros servicios

# Contenedores no inician
# Solución: Revisar logs
docker-compose logs backend-node
docker-compose logs api_gateway

# Limpiar todo y empezar de nuevo
docker-compose down -v
docker system prune -a
docker-compose up -d
```

### Instalación Local
```bash
# Error: módulos Python no encontrados
# Solución: Asegúrate que el venv está activado y ejecuta:
pip install -r requirements.txt

# Error: Puerto ya en uso
# Solución: Cambiar el puerto en el comando de inicio:
uvicorn main:app --port 8001

# Error: npm install falla
# Solución: Limpiar caché y reinstalar
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 📖 Documentación Adicional

- **React + TypeScript**: Consulta `frontend/README.md`
- **API Gateway**: Visita http://localhost:8000/docs (cuando está corriendo)
- **Chakra UI**: https://chakra-ui.com/
- **RealESRGAN**: https://github.com/xinntao/Real-ESRGAN
- **RemoveBG**: https://github.com/carlospolop/rembg

## 📄 Licencia

Este proyecto está bajo la licencia ISC. Consulta el archivo `LICENSE` para más detalles.

## 👨‍💻 Autor

Desarrollado por LucasGonzaloR03


