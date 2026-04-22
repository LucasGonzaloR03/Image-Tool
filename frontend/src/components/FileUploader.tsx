import {
  Box,
  Text,
  VStack,
  Button,
  Badge,
  HStack,
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import { Upload, Trash2, Image } from "lucide-react";
import { ConfirmClearDialog } from "./Dialogs/ConfirmClearDialog";
import { useColorMode } from "./ui/color-mode";

interface Props {
  files: File[];
  setFiles: (files: File[]) => void;
  onClear?: () => void;
}

export const FileUpload = ({ files, setFiles, onClear }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [openClearDialog, setOpenClearDialog] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const { colorMode } = useColorMode();

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    setFiles(Array.from(fileList));
  };

  const handleClear = () => {
    if (onClear) onClear();
    else setFiles([]);
    setOpenClearDialog(false);
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <VStack align="stretch" gap={4} h="100%">
      <Box
        border="2px dashed"
        borderColor={
          isDragActive
            ? "brand.500"
            : colorMode === "light"
            ? "gray.300"
            : "gray.600"
        }
        borderRadius="xl"
        p={8}
        minHeight={{ base: "150px", md: "400px" }}
        display="flex"
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        cursor="pointer"
        transition="all 0.2s"
        bg={
          isDragActive
            ? colorMode === "light"
              ? "brand.50"
              : "brand.900/20"
            : "transparent"
        }
        _hover={{ borderColor: "brand.500" }}
        onClick={handleClick}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <VStack gap={2}>
          <Box as={Upload} boxSize={10} color="brand.500" />
          <Text fontWeight="bold" fontSize="lg">
            Arrastrá imágenes acá
          </Text>
          <Text fontSize="sm" color="gray.500">
            o hacé click para seleccionar
          </Text>
        </VStack>
      </Box>

      <HStack justify="space-between" p={3} borderWidth="1px" borderRadius="lg">
        <HStack>
          <Box as={Image} boxSize={5} color="brand.500" />
          <Text fontSize="sm">Imágenes cargadas</Text>
        </HStack>
        <Badge colorScheme="brand" fontSize="md" borderRadius="full" px={3}>
          {files.length}
        </Badge>
      </HStack>

      <Button
        colorScheme="red"
        variant="outline"
        size="md"
        disabled={!files.length}
        onClick={() => setOpenClearDialog(true)}
      >
        <HStack gap={2}>
          <Trash2 size={16} />
          <Text>Limpiar todo</Text>
        </HStack>
      </Button>

      {/* Input oculto */}
      <input
        type="file"
        multiple
        ref={inputRef}
        onChange={(e) => handleFiles(e.target.files)}
        accept="image/*"
        style={{ display: 'none' }}
      />

      <ConfirmClearDialog
        open={openClearDialog}
        onClose={() => setOpenClearDialog(false)}
        onConfirm={handleClear}
      />
    </VStack>
  );
};