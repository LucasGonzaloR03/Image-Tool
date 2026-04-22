import { Box, Spinner, Text, VStack } from "@chakra-ui/react";

interface Props {
    loading: boolean;
}

export const LoadingOverlay = ({ loading }: Props) => {
    if (!loading) return null;

    return (
        <Box
            position="fixed"
            top={0}
            left={0}
            w="100vw"
            h="100vh"
            bg="blackAlpha.600"
            zIndex={9999}
            display="flex"
            alignItems="center"
            justifyContent="center"
        >
            <VStack color="white">
                <Spinner size="xl" />
                <Text>Procesando imágenes...</Text>
            </VStack>
        </Box>
    );
};