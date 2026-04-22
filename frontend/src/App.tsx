import {
  Grid,
  GridItem,
  Box,
  Heading,
  HStack,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { ResizeForm } from "./components/ResizeForm";
import { ProcessButton } from "./components/ProcessButton";
import { FileUpload } from "./components/FileUploader";
import { ImagePreviewList } from "./components/PreviewList";
import { LoadingOverlay } from "./components/LoadingOverlay";
import { Toaster } from "./components/ui/toaster";
import type { ResizeOptions } from "./types/image";
import { ColorModeButton } from "./components/ui/color-mode";

const defaultOptions: ResizeOptions = {
  width: 0,
  height: 0,
  unit: "px",
  enhance: false,
  scale: 2,
  keepSize: false,
  keepAspectRatio: false,
  format: "png",
  quality: 90,
  removeBackground: false,
};

export default function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [options, setOptions] = useState<ResizeOptions>(defaultOptions);
  const [loadingGlobal, setLoadingGlobal] = useState(false);

  const handleClearAll = () => {
    setFiles([]);
    setOptions(defaultOptions);
  };

  return (
    <>
      <Box bg="bg.default" color="fg.default" minH="100vh">
        <Box maxW="1400px" mx="auto" p={6}>
          <HStack justify="space-between" mb={8}>
            <HStack gap={3}>
              <Sparkles size={32} color="#3b82f6" />
              <Heading size="xl" color="brand.500">
                Image Tool
              </Heading>
            </HStack>
            <ColorModeButton />
          </HStack>

          <Text color="fg.muted" mb={6}>
            Redimensioná, mejorá con IA, eliminá fondos y convertí tus imágenes
          </Text>

          <Grid
            templateColumns={{ base: "1fr", md: "300px 1fr 340px" }}
            gap={6}
          >
            <GridItem>
              <FileUpload
                files={files}
                setFiles={setFiles}
                onClear={handleClearAll}
              />
            </GridItem>
            <GridItem>
              <ImagePreviewList files={files} options={options} />
            </GridItem>
            <GridItem>
              <ResizeForm options={options} onChange={setOptions} />
              <ProcessButton
                files={files}
                options={options}
                setGlobalLoading={setLoadingGlobal}
              />
            </GridItem>
          </Grid>
        </Box>
      </Box>
      <LoadingOverlay loading={loadingGlobal} />
      <Toaster />
    </>
  );
}