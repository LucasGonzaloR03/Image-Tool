import { Button, VStack, Progress, Text, HStack, Spinner } from "@chakra-ui/react";
import { useRef, useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import type { ResizeOptions } from "../types/image";
import { downdloadProcessedImages, uploadImages } from "../services/api";
import { useProgress } from "../hooks/useProgress";
import { toaster } from "./ui/toaster";

interface Props {
  files: File[];
  options: ResizeOptions;
  setGlobalLoading?: (value: boolean) => void;
}

export const ProcessButton = ({ files, options, setGlobalLoading }: Props) => {
  const [jobId, setJobId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const hasDownloaded = useRef(false);
  const { progress, isComplete, failures, reset} = useProgress(jobId || undefined);

  // Descarga automática cuando el backend confirma que el ZIP está listo
  useEffect(() => {
    if (isComplete && jobId && !hasDownloaded.current) {
      hasDownloaded.current = true;

      downdloadProcessedImages(jobId)
        .then((blob: Blob) => {
          // Crear URL local para el blob
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'imagenes.zip';
          document.body.appendChild(link); // necesario para Firefox
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url); // liberar memoria

          toaster.create({
            description: "Descarga completada",
            type: "success",
            duration: 3000,
          });

          if (failures.length > 0) {
            toaster.create({
              description: `⚠️ ${failures.length} imagen(es) fallaron: ${failures.join(", ")}`,
              type: "warning",
              duration: 5000,
            });
          }
        })
        .catch((err) => {
          console.error(err);
          toaster.create({
            description: "Error al descargar el archivo",
            type: "error",
            duration: 3000,
          });
        })
        .finally(() => {
          setLoading(false);
          setGlobalLoading?.(false);
          setJobId(null);
        });
    }
  }, [isComplete, jobId, failures]);

  const handleProcess = async () => {
    if (!files.length) {
      toaster.create({
        description: "No hay imágenes para procesar",
        type: "warning",
        duration: 3000,
      });
      return;
    }

    hasDownloaded.current = false;
    reset();

    try {
      setLoading(true);
      setGlobalLoading?.(true);

      const { jobId: newJobId } = await uploadImages(files, options);
      setJobId(newJobId);
    } catch (err) {
      console.error(err);
      toaster.create({
        description: "Error al iniciar el procesamiento",
        type: "error",
        duration: 3000,
      });
      setLoading(false);
      setGlobalLoading?.(false);
    }
  };

  return (
    <VStack mt={6} w="full" gap={4}>
      <Button
        colorScheme="blue"
        width="full"
        size="lg"
        onClick={handleProcess}
        disabled={!files.length || loading}
      >
        {/* ✅ En lugar de leftIcon, ponemos el ícono como hijo con HStack */}
        <HStack gap={2} justify="center" w="full">
          {loading ? <Spinner size="sm" /> : <Sparkles size={18} />}
          <Text>{loading ? "Procesando..." : "Procesar imágenes"}</Text>
        </HStack>
      </Button>

      {loading && (
        <VStack w="full" gap={2}>
          <Progress.Root value={progress} w="full" size="md" colorScheme="brand">
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
          <HStack justify="space-between" w="full">
            <Text fontSize="sm" color="gray.500">
              Procesando...
            </Text>
            <Text fontSize="sm" fontWeight="bold" color="brand.500">
              {progress}%
            </Text>
          </HStack>
        </VStack>
      )}
    </VStack>
  );
};