import {
    VStack,
    Input,
    Select,
    Checkbox,
    createListCollection,
    Text,
    HStack,
    Box,
    Separator,
} from "@chakra-ui/react";
import type { ResizeOptions, Unit } from "../types/image";
import { AdvancedOptions } from "./AdvancedOptions";

interface Props {
    options: ResizeOptions;
    onChange: (options: ResizeOptions) => void;
}

const unitCollection = createListCollection({
    items: [
        { label: "px", value: "px" },
        { label: "%", value: "%" },
        { label: "cm", value: "cm" },
        { label: "mm", value: "mm" },
    ],
});

const scaleCollection = createListCollection({
    items: [
        { label: "x2 (Real-ESRGAN)", value: "2" },
        { label: "x4 (Real-ESRGAN)", value: "4" },
    ],
});

export const ResizeForm = ({ options, onChange }: Props) => {
    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>, key: "width" | "height") => {
        const value = e.target.value === "" ? 0 : Number(e.target.value);
        onChange({ ...options, [key]: value });
    };

    return (
        <VStack align="stretch" gap={5}>
            {/* Sección Redimensionar */}
            <Box>
                <Text fontWeight="bold" mb={3} fontSize="md">
                    📐 Redimensionar
                </Text>
                <HStack gap={3}>
                    <Input
                        type="number"
                        value={options.width || ""}
                        onChange={(e) => handleNumberChange(e, "width")}
                        placeholder="Ancho"
                        bg="transparent"
                    />
                    <Input
                        type="number"
                        value={options.height || ""}
                        onChange={(e) => handleNumberChange(e, "height")}
                        placeholder="Alto"
                        bg="transparent"
                    />
                </HStack>
                <Select.Root
                    collection={unitCollection}
                    value={[options.unit]}
                    onValueChange={(details) =>
                        onChange({ ...options, unit: details.value[0] as Unit })
                    }
                    mt={2}
                >
                    <Select.Trigger>
                        <Select.ValueText placeholder="Unidad" />
                    </Select.Trigger>
                    <Select.Content>
                        <Select.Item item="px">px</Select.Item>
                        <Select.Item item="%">%</Select.Item>
                        <Select.Item item="cm">cm</Select.Item>
                        <Select.Item item="mm">mm</Select.Item>
                    </Select.Content>
                </Select.Root>
            </Box>

            <Separator />

            {/* Opciones avanzadas (acordeón) */}
            <AdvancedOptions options={options} onChange={onChange} />

            <Separator />

            {/* Sección Mejora con IA */}
            <Box>
                <Text fontWeight="bold" mb={3} fontSize="md">
                    🧠 Mejora con IA
                </Text>
                <Checkbox.Root
                    checked={options.enhance}
                    onCheckedChange={(details) =>
                        onChange({ ...options, enhance: !!details.checked })
                    }
                >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                        <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Checkbox.Label>Activar mejora de resolución</Checkbox.Label>
                </Checkbox.Root>

                {options.enhance && (
                    <VStack mt={3} pl={4} align="stretch" gap={3}>
                        <Select.Root
                            collection={scaleCollection}
                            value={[String(options.scale || 2)]}
                            onValueChange={(details) =>
                                onChange({ ...options, scale: Number(details.value[0]) })
                            }
                        >
                            <Select.Trigger>
                                <Select.ValueText placeholder="Escala" />
                            </Select.Trigger>
                            <Select.Content>
                                <Select.Item item="2">x2 (Real-ESRGAN)</Select.Item>
                                <Select.Item item="4">x4 (Real-ESRGAN)</Select.Item>
                            </Select.Content>
                        </Select.Root>
                        <Checkbox.Root
                            checked={options.keepSize}
                            onCheckedChange={(details) =>
                                onChange({ ...options, keepSize: !!details.checked })
                            }
                        >
                            <Checkbox.HiddenInput />
                            <Checkbox.Control />
                            <Checkbox.Label>
                                Mantener tamaño original deseado
                            </Checkbox.Label>
                        </Checkbox.Root>
                    </VStack>
                )}
            </Box>
        </VStack>
    );
};