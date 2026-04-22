import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const customConfig = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#eff6ff" },
          500: { value: "#3b82f6" },
          600: { value: "#2563eb" },
          700: { value: "#1d4ed8" },
        },
      },
      fonts: {
        heading: { value: `'Inter', system-ui, -apple-system, sans-serif` },
        body: { value: `'Inter', system-ui, -apple-system, sans-serif` },
      },
    },
    semanticTokens: {
      colors: {
        "bg.default": {
          value: { _light: "white", _dark: "gray.900" },
        },
        // ✅ Agrega estos tokens para el texto
        "fg.default": {
          value: { _light: "gray.800", _dark: "gray.100" },
        },
        "fg.muted": {
          value: { _light: "gray.600", _dark: "gray.400" },
        },
        "border.default": {
          value: { _light: "gray.200", _dark: "gray.700" },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, customConfig);