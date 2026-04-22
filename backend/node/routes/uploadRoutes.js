import { Router } from "express";
import multer from "multer";
import { join } from "path";
import { existsSync } from "fs";
import { processImages } from "../controllers/uploadController.js";

const router = Router();
const upload = multer({ dest: "temp/" });

/**
 * @openapi
 * /upload:
 *   post:
 *     summary: Subir imágenes y comenzar el procesamiento
 *     tags: [Imágenes]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               width:
 *                 type: number
 *               height:
 *                 type: number
 *               unit:
 *                 type: string
 *                 enum: [px, %, cm, mm]
 *               enhance:
 *                 type: boolean
 *               scale:
 *                 type: integer
 *                 enum: [2,4]
 *               keepSize:
 *                 type: boolean
 *               format:
 *                 type: string
 *                 enum: [png, jpg, webp]
 *               keepAspectRatio:
 *                 type: boolean
 *               quality:
 *                 type: integer
 *               removeBackground:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Procesamiento iniciado, devuelve jobId
 *       403:
 *         description: API Key inválida
 */
router.post("/upload", upload.array("images"), processImages);

/**
 * @openapi
 * /download/{jobId}:
 *   get:
 *     summary: Descargar ZIP con las imágenes procesadas
 *     tags: [Imágenes]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Archivo ZIP
 *       404:
 *         description: ZIP no encontrado o no listo
 */
router.get("/download/:jobId", (req, res) => {
    const filePath = join("output", `${req.params.jobId}.zip`);
    if (!existsSync(filePath)) {
        return res.status(404).json({ error: "Archivo no listo o no existe" });
    }
    res.download(filePath, "imagenes.zip");
});

export default router;