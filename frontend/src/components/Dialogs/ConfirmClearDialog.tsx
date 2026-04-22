import {
    Dialog,
    Button,
    Portal,
    VStack,
    Text,
    HStack,
} from "@chakra-ui/react";

interface Props {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export const ConfirmClearDialog = ({ open, onClose, onConfirm }: Props) => {
    return (
        <Dialog.Root open={open} onOpenChange={(e) => !e.open && onClose()}>
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner>
                    <Dialog.Content>
                        {/* HEADER */}
                        <Dialog.Header>
                            <Dialog.Title>Limpiar todo</Dialog.Title>
                        </Dialog.Header>
                        {/* BODY */}
                        <Dialog.Body>
                            <VStack align="start" gap={2}>
                                <Text>
                                    ¿Seguro que querés eliminar todas las imágenes?
                                </Text>
                                <Text fontSize="sm" color="gray.500">
                                    Esta acción no se puede deshacer.
                                </Text>
                            </VStack>
                        </Dialog.Body>
                        {/* FOOTER (SIEMPRE ABAJO) */}
                        <Dialog.Footer>
                            <HStack justify="flex-end" w="100%">
                                <Button variant="outline" onClick={onClose}>
                                    Cancelar
                                </Button>
                                <Button colorScheme="red" onClick={onConfirm}>
                                    Limpiar
                                </Button>
                            </HStack>
                        </Dialog.Footer>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    );
};