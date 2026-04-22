import { useState } from "react";
import { Box, Grid, Pagination, Text, IconButton, HStack } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ImagePreview } from "./ImagePreview";
import type { ResizeOptions } from "../types/image";

interface Props {
    files: File[];
    options: ResizeOptions;
}

const ITEMS_PER_PAGE = 6;
const CARD_HEIGHT = 260; // Altura real de cada tarjeta (ajústala si cambias ImagePreview)

export const ImagePreviewList = ({ files, options }: Props) => {
    const [page, setPage] = useState(1);
    const totalPages = Math.ceil(files.length / ITEMS_PER_PAGE);
    const start = (page - 1) * ITEMS_PER_PAGE;
    const currentFiles = files.slice(start, start + ITEMS_PER_PAGE);

    // Altura de la cuadrícula: 2 filas × altura de tarjeta + gap entre filas (16px)
    const gridHeight = 2 * CARD_HEIGHT + 16;

    if (files.length === 0) {
        return (
            <Box borderWidth="1px" borderRadius="md" p={4} textAlign="center">
                <Text color="gray.500">No hay imágenes cargadas</Text>
            </Box>
        );
    }

    return (
        <Box
            borderWidth="1px"
            borderRadius="md"
            p={4}
            // Altura total = cuadrícula + espacio para paginación
            height={`${gridHeight + 80}px`}
            display="flex"
            flexDirection="column"
        >
            {/* Contenedor de cuadrícula con altura fija (sin scroll) */}
            <Box flexShrink={0} height={`${gridHeight}px`} mb={4}>
                <Grid templateColumns="repeat(3, 1fr)" gap={4} height="100%">
                    {currentFiles.map((file, idx) => (
                        <ImagePreview key={start + idx} file={file} options={options} />
                    ))}
                </Grid>
            </Box>

            {/* Paginación: solo visible si hay más de una página */}
            {totalPages > 1 && (
                <Pagination.Root
                    count={files.length}
                    pageSize={ITEMS_PER_PAGE}
                    page={page}
                    onPageChange={(e) => setPage(e.page)}
                    siblingCount={1}
                >
                    <HStack justify="center" mt={2} gap={2}>
                        <Pagination.PrevTrigger asChild>
                            <IconButton size="sm" aria-label="Anterior">
                                <ChevronLeft size={18} />
                            </IconButton>
                        </Pagination.PrevTrigger>

                        
                        <Pagination.Items
                          render={(page) => (
                            <IconButton variant={{ base: "ghost", _selected: "outline" }}>
                              {page.value}
                            </IconButton>
                          )}
                        />

                        <Pagination.NextTrigger asChild>
                            <IconButton size="sm" aria-label="Siguiente">
                                <ChevronRight size={18} />
                            </IconButton>
                        </Pagination.NextTrigger>
                    </HStack>
                </Pagination.Root>
            )}
        </Box>
    );
};