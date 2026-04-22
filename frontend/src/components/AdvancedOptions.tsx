import {
  VStack,
  Button,
  Select,
  Checkbox,
  Box,
  Slider,
  Text,
  HStack,
  Badge,
  createListCollection,
} from "@chakra-ui/react";
import { useState } from "react";
import { ChevronDown, ChevronUp, Settings } from "lucide-react";
import type { ResizeOptions, ImageFormat } from "../types/image";

interface Props {
  options: ResizeOptions;
  onChange: (options: ResizeOptions) => void;
}

const formatCollection = createListCollection({
  items: [
    { label: "PNG (con transparencia)", value: "png" },
    { label: "JPG (con compresión)", value: "jpg" },
    { label: "WEBP (moderno)", value: "webp" },
  ],
});

export const AdvancedOptions = ({ options, onChange }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <VStack w="100%" align="stretch">
      <Button
        variant="ghost"
        onClick={() => setOpen(!open)}
        justifyContent="space-between"
        fontWeight="normal"
        px={0}
      >
        <HStack gap={2}>
          <Settings size={16} />
          <Text>Opciones avanzadas</Text>
        </HStack>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </Button>

      {open && (
        <Box p={4} borderWidth="1px" borderRadius="lg" bg="bg.muted">
          <VStack gap={4}>
            {/* Formato */}
            <Box w="100%">
              <Text fontSize="sm" fontWeight="medium" mb={2}>
                Formato de salida
              </Text>
              <Select.Root
                collection={formatCollection}
                value={[options.format]}
                onValueChange={(details) =>
                  onChange({
                    ...options,
                    format: details.value[0] as ImageFormat,
                  })
                }
              >
                <Select.Trigger>
                  <Select.ValueText />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item item="png">PNG (con transparencia)</Select.Item>
                  <Select.Item item="jpg">JPG (con compresión)</Select.Item>
                  <Select.Item item="webp">WEBP (moderno)</Select.Item>
                </Select.Content>
              </Select.Root>
            </Box>

            {/* Calidad (solo para JPG y WEBP) */}
            {(options.format === "jpg" || options.format === "webp") && (
              <Box w="100%">
                <HStack justify="space-between" mb={1}>
                  <Text fontSize="sm">Calidad</Text>
                  <Badge colorScheme="brand" borderRadius="full">
                    {options.quality}%
                  </Badge>
                </HStack>
                <Slider.Root
                  min={10}
                  max={100}
                  value={[options.quality || 90]}
                  onValueChange={(val) =>
                    onChange({ ...options, quality: val.value[0] })
                  }
                >
                  <Slider.Control>
                    <Slider.Track>
                      <Slider.Range />
                    </Slider.Track>
                    <Slider.Thumb index={0} />
                  </Slider.Control>
                </Slider.Root>
              </Box>
            )}

            {/* Quitar fondo (solo PNG) */}
            {options.format === "png" && (
              <Checkbox.Root
                checked={options.removeBackground}
                onCheckedChange={(details) =>
                  onChange({ ...options, removeBackground: !!details.checked })
                }
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label>Quitar fondo (remove.bg)</Checkbox.Label>
              </Checkbox.Root>
            )}

            {/* Presets rápidos */}
            <Box w="100%">
              <Text fontSize="sm" fontWeight="medium" mb={2}>
                Presets rápidos
              </Text>
              <HStack gap={2} wrap="wrap">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() =>
                    onChange({
                      ...options,
                      width: 1080,
                      height: 1080,
                      preset: "instagram",
                    })
                  }
                >
                  📱 Instagram
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() =>
                    onChange({
                      ...options,
                      width: 1920,
                      height: 1080,
                      preset: "hd",
                    })
                  }
                >
                  🖥️ HD (1920×1080)
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() =>
                    onChange({
                      ...options,
                      width: 0,
                      height: 0,
                      preset: "original",
                    })
                  }
                >
                  🔄 Original
                </Button>
              </HStack>
            </Box>

            {/* Mantener relación de aspecto */}
            <Checkbox.Root
              checked={options.keepAspectRatio}
              onCheckedChange={(details) =>
                onChange({ ...options, keepAspectRatio: !!details.checked })
              }
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Mantener relación de aspecto</Checkbox.Label>
            </Checkbox.Root>
          </VStack>
        </Box>
      )}
    </VStack>
  );
};