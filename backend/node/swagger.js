import swaggerJsdoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Image Toolkit API",
            version: "1.0.0",
            description: "API para procesar imágenes: redimensionar, mejorar con IA (upscale), quitar fondo, convertir formatos.",
        },
        servers: [
            {
                url: "http://localhost:3001/api",
                description: "Servidor local",
            },
        ],
        components: {
            securitySchemes: {
                ApiKeyAuth: {
                    type: "apiKey",
                    in: "header",
                    name: "X-API-Key",
                },
            },
        },
        security: [{ ApiKeyAuth: [] }],
    },
    apis: ["./routes/*.js", "./controllers/*.js"],
};

export default swaggerJsdoc(options);