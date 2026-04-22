import axios from "axios";
import type { ResizeOptions } from "../types/image";

/**
 * ⚠️ IMPORTANTE:
 * No leer import.meta.env en top-level porque se cachea en tests.
 * Siempre usar funciones para que sea dinámico.
 */

const getApiBase = (): string =>
  import.meta.env.VITE_API_URL || "http://localhost:3001/api";

const getApiKey = (): string | undefined =>
  import.meta.env.VITE_API_KEY;

/**
 * Upload de imágenes
 */
export const uploadImages = async (
  files: File[],
  options: ResizeOptions
) => {
  const formData = new FormData();

  // Archivos
  files.forEach((file) => formData.append("images", file));

  // Opciones
  formData.append("width", options.width.toString());
  formData.append("height", options.height.toString());
  formData.append("unit", options.unit);
  formData.append("enhance", String(options.enhance));
  formData.append("scale", options.scale ? String(options.scale) : "2");
  formData.append("keepSize", String(options.keepSize));
  formData.append("format", options.format);
  formData.append("keepAspectRatio", String(options.keepAspectRatio));
  formData.append("quality", options.quality.toString());
  formData.append("removeBackground", String(options.removeBackground));

  // Headers dinámicos
  const headers: Record<string, string> = {};
  const apiKey = getApiKey();

  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }

  const response = await axios.post(
    `${getApiBase()}/upload`,
    formData,
    { headers }
  );

  return response.data;
};

/**
 * Descarga de imágenes procesadas
 */
export const downdloadProcessedImages = async (jobId: string) => {
  const headers: Record<string, string> = {};
  const apiKey = getApiKey();

  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }

  const response = await axios.get(
    `${getApiBase()}/download/${jobId}`,
    {
      responseType: "blob",
      headers,
    }
  );

  return response.data;
};