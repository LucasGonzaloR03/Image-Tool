export type Unit = "px" | "%" | "cm" | "mm";
export type ImageFormat = "png" | "jpg" | "webp";

export interface ResizeOptions {
    width: number;
    height: number;
    unit: Unit;
    enhance: boolean;
    scale?: number;
    keepSize: boolean;
    keepAspectRatio: boolean;
    format: ImageFormat;
    quality: number; 
    removeBackground: boolean; 
    preset?: "instagram" | "hd" | "original"; 
}

export interface UploadResponse {
    blob: Blob;
}