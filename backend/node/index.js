import express, { json } from "express";
import cors from "cors";
import uploadRoutes from "./routes/uploadRoutes.js";
import { serve, setup } from "swagger-ui-express";
import swaggerSpec from "./swagger.js";
import "./services/ws.js";

const app = express();

// Configuración de CORS para permitir peticiones desde el frontend (localhost)
const corsOptions = {
    origin: ["http://localhost", "http://localhost:3001", "http://127.0.0.1", "http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-API-Key"],
    credentials: true,
};
app.use(cors(corsOptions));

const API_KEY = process.env.API_KEY;
if (API_KEY) {
    app.use((req, res, next) => {
        const clientKey = req.headers["x-api-key"];
        if (!clientKey || clientKey !== API_KEY) {
            return res.status(403).json({ error: "Invalid API Key" });
        }
        next();
    });
}

app.use(json());

app.use("/api-docs", serve, setup(swaggerSpec));
app.use("/api", uploadRoutes);

app.listen(3001, () => {
    console.log(`
╔══════════════════════════════════════════════════════╗
║   🟢 IMAGE TOOLKIT - BACKEND NODE.JS                 ║
╠══════════════════════════════════════════════════════╣
║   📡 API REST:     http://localhost:3001/api        ║
║   📚 Swagger UI:   http://localhost:3001/api-docs   ║
║   🔌 WebSocket:    ws://localhost:3002              ║
╚══════════════════════════════════════════════════════╝
    `);
});