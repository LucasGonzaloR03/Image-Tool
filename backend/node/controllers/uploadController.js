import sharp from "sharp";
import fsExtra from "fs-extra";
import { createWriteStream } from "fs";
import axios from "axios";
import archiver from "archiver";
import FormData from "form-data";
import pLimit from "p-limit";
import { join } from "path";
import { clients } from "../services/ws.js";
import { v2 as cloudinary } from "cloudinary";

const { ensureDir, remove } = fsExtra;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const limit = pLimit(3);

// ========= CONFIGURACIÓN DEL GATEWAY PYTHON =========
const PYTHON_GATEWAY_URL = process.env.PYTHON_GATEWAY_URL || "http://api_gateway:8000/process";
const PYTHON_GATEWAY_API_KEY = process.env.PYTHON_GATEWAY_API_KEY;

export function convertToPx(value, unit, original) {
    if (unit === "px") return value;
    if (unit === "%") return Math.round((value / 100) * original);
    if (unit === "cm") return Math.round((value * 96) / 2.54);
    if (unit === "mm") return Math.round((value * 96) / 25.4);
}

export async function processImages(req, res) {
    const jobId = Date.now().toString();

    const {
        width,
        height,
        unit,
        enhance,
        format,
        quality,
        removeBackground,
        keepAspectRatio,
        keepSize,
        scale,
    } = req.body;

    const outputPath = join("output", `${jobId}.zip`);
    await ensureDir("output");

    const scaleDefault = scale ? Number(scale) : 2;
    const enhanceBoolean = enhance === "true";
    const removeBackgroundBoolean = removeBackground === "true";

    res.json({ jobId });

    const archive = archiver("zip", { zlib: { level: 6 } });
    const output = createWriteStream(outputPath);
    archive.pipe(output);

    const total = req.files.length;
    let processed = 0;

    const sendProgress = (progress, extra = {}) => {
        const client = clients.get(jobId);
        if (client && client.readyState === 1) {
            client.send(JSON.stringify({ progress, ...extra }));
        }
    };

    let targetWidth = null;
    let targetHeight = null;
    if (width || height) {
        const sampleFile = req.files[0];
        const sampleMeta = await sharp(sampleFile.path).metadata();
        targetWidth = width ? convertToPx(+width, unit, sampleMeta.width) : null;
        targetHeight = height ? convertToPx(+height, unit, sampleMeta.height) : null;
    }

    const tasks = req.files.map((file) =>
        limit(async () => {
            try {
                let buffer = await sharp(file.path).toBuffer();

                const shouldResizeBefore = !enhanceBoolean || (enhanceBoolean && keepSize !== "true");
                if (shouldResizeBefore && (targetWidth || targetHeight)) {
                    buffer = await sharp(buffer)
                        .resize({
                            width: targetWidth || null,
                            height: targetHeight || null,
                            fit: keepAspectRatio === "true" ? "inside" : "fill",
                        })
                        .toBuffer();
                }

                if (enhanceBoolean || removeBackgroundBoolean) {
                    const form = new FormData();
                    form.append("file", buffer, {
                        filename: file.originalname,
                        contentType: file.mimetype,
                    });

                    const headers = form.getHeaders();
                    if (PYTHON_GATEWAY_API_KEY) {
                        headers["X-API-Key"] = PYTHON_GATEWAY_API_KEY;
                    }

                    const response = await axios.post(
                        `${PYTHON_GATEWAY_URL}?scale=${scaleDefault}&enhance=${enhanceBoolean}&remove_bg_flag=${removeBackgroundBoolean}`,
                        form,
                        {
                            headers,
                            responseType: "arraybuffer",
                            timeout: 5 * 60 * 1000,
                        }
                    );

                    buffer = Buffer.from(response.data);

                    if (keepSize === "true" && (targetWidth || targetHeight)) {
                        buffer = await sharp(buffer)
                            .resize({
                                width: targetWidth || null,
                                height: targetHeight || null,
                                fit: keepAspectRatio === "true" ? "inside" : "fill",
                            })
                            .toBuffer();
                    }
                }

                let final = sharp(buffer);
                if (format === "png") {
                    final = final.png();
                } else if (format === "jpg") {
                    final = final.jpeg({ quality: Number(quality) || 90 });
                } else if (format === "webp") {
                    final = final.webp({ quality: Number(quality) || 90 });
                }

                buffer = await final.toBuffer();

                const ext = format || file.originalname.split(".").pop();
                const name = file.originalname.replace(/\.[^/.]+$/, "");
                archive.append(buffer, { name: `${name}.${ext}` });

                await remove(file.path);
                processed++;
                sendProgress(Math.round((processed / total) * 100));
            } catch (err) {
                console.error(`Error procesando ${file.originalname}:`, err.message);
                await remove(file.path).catch(() => {});
                processed++;
                sendProgress(Math.round((processed / total) * 100), { failed: file.originalname });
            }
        })
    );

    await Promise.all(tasks);

    await new Promise((resolve, reject) => {
        output.on("close", resolve);
        archive.on("error", reject);
        archive.finalize();
    });

    let zipUrl = null;
    try {
        const uploadResult = await cloudinary.uploader.upload(outputPath, {
            folder: "image_toolkit/zips",
            resource_type: "auto",
            public_id: jobId,
            overwrite: true,
        });
        zipUrl = uploadResult.secure_url;
        console.log(`ZIP subido a Cloudinary: ${zipUrl}`);
    } catch (err) {
        console.error(`Error subiendo ZIP a Cloudinary: ${err.message}`);
    }

    sendProgress(100, { complete: true, zipUrl });

    setTimeout(() => {
        remove(outputPath).catch(() => {});
    }, 1000 * 60 * 10);
}