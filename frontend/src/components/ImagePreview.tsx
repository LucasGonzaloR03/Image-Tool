import {
  Card,
  Image,
  Text,
  VStack,
  HStack,
  Badge,
  Dialog,
  Portal,
  IconButton,
  Skeleton,
  Box,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import type { ResizeOptions } from "../types/image";
import { X } from "lucide-react";

interface ImagePreviewProps {
  file: File;
  options: ResizeOptions;
}

function convertToPx(value: number, unit: string, original: number) {
  if (!value) return 0;
  switch (unit) {
    case "px": return value;
    case "%": return Math.round((value / 100) * original);
    case "cm": return Math.round((value * 96) / 2.54);
    case "mm": return Math.round((value * 96) / 25.4);
    default: return value;
  }
}

async function createThumbnail(file: File): Promise<{ thumb: string; width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.src = url;
    img.onload = () => {
      const naturalWidth = img.naturalWidth;
      const naturalHeight = img.naturalHeight;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const MAX_SIZE = 200;
      let { width, height } = img;
      if (width > height) {
        height = (height / width) * MAX_SIZE;
        width = MAX_SIZE;
      } else {
        width = (width / height) * MAX_SIZE;
        height = MAX_SIZE;
      }
      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);
      const thumb = canvas.toDataURL("image/jpeg", 0.7);
      URL.revokeObjectURL(url);
      resolve({ thumb, width: naturalWidth, height: naturalHeight });
    };
  });
}

export function ImagePreview({ file, options }: ImagePreviewProps) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [loadingThumb, setLoadingThumb] = useState(true);
  const [dialogUrl, setDialogUrl] = useState<string | null>(null);

  // Cargar thumbnail y dimensiones al montar o cambiar file
  useEffect(() => {
    let mounted = true;
    setLoadingThumb(true);
    createThumbnail(file).then(({ thumb, width, height }) => {
      if (mounted) {
        setThumbnail(thumb);
        setDimensions({ width, height });
        setLoadingThumb(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [file]);

  // Generar URL para el diálogo solo cuando se abre (lazy)
  const handleOpenDialog = () => {
    if (!dialogUrl) {
      setDialogUrl(URL.createObjectURL(file));
    }
  };

  // Limpiar URL del diálogo al desmontar
  useEffect(() => {
    return () => {
      if (dialogUrl) URL.revokeObjectURL(dialogUrl);
    };
  }, [dialogUrl]);

  const finalWidth = convertToPx(options.width, options.unit, dimensions.width);
  const finalHeight = convertToPx(options.height, options.unit, dimensions.height);

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Card.Root
          maxW="240px"
          height="240px"
          cursor="pointer"
          overflow="hidden"
          _hover={{ transform: "scale(1.02)", shadow: "lg" }}
          transition="all 0.2s"
          onClick={handleOpenDialog}  // ✅ Genera la URL antes de abrir
        >
          <Card.Body p={3}>
            <VStack gap={2}>
              <Box position="relative" w="full" h="120px" display="flex" alignItems="center" justifyContent="center">
                <Skeleton loading={loadingThumb} borderRadius="md" w="full" h="full">
                  {thumbnail && (
                    <Image
                      src={thumbnail}
                      objectFit="contain"
                      width="100%"
                      height="100%"
                    />
                  )}
                </Skeleton>
              </Box>
              <Text fontSize="sm" fontWeight="semibold" lineClamp={1}>
                {file.name}
              </Text>
              <HStack gap={1}>
                <Badge colorScheme="blue">{(file.size / 1024).toFixed(0)} KB</Badge>
                <Badge colorScheme="purple">{file.type.split('/')[1]?.toUpperCase() || 'IMG'}</Badge>
              </HStack>
              <Text fontSize="xs" color="gray.500">
                {dimensions.width}×{dimensions.height}
              </Text>
              <Text fontSize="xs" color="green.500">
                → {finalWidth || '-'}×{finalHeight || '-'}
              </Text>
            </VStack>
          </Card.Body>
        </Card.Root>
      </Dialog.Trigger>

      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="700px">
            <Dialog.Header>
              <Dialog.Title>{file.name}</Dialog.Title>
              <Dialog.CloseTrigger asChild>
                <IconButton aria-label="Cerrar" size="sm" variant="ghost">
                  <X size={18} />
                </IconButton>
              </Dialog.CloseTrigger>
            </Dialog.Header>
            <Dialog.Body>
              <VStack gap={4}>
                {dialogUrl && (
                  <Image
                    src={dialogUrl}
                    maxH="500px"
                    objectFit="contain"
                    borderRadius="md"
                  />
                )}
                <HStack>
                  <Badge>Original: {dimensions.width} × {dimensions.height}</Badge>
                  <Badge colorScheme="green">
                    Final: {finalWidth || "-"} × {finalHeight || "-"}
                  </Badge>
                </HStack>
              </VStack>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}