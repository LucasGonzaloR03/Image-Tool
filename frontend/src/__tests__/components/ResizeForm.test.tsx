import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ResizeForm } from '../../components/ResizeForm';
import { ChakraProvider } from '@chakra-ui/react';
import type { ResizeOptions } from '../../types/image';
import { system } from '../../theme';


vi.mock('../../components/AdvancedOptions', () => ({
  AdvancedOptions: () => <div data-testid="advanced-options">Advanced Options</div>,
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ChakraProvider value={system}>{children}</ChakraProvider>
);

const defaultOptions: ResizeOptions = {
  width: 800,
  height: 600,
  unit: 'px',
  enhance: false,
  scale: 2,
  keepSize: false,
  format: 'jpg',
  keepAspectRatio: true,
  quality: 80,
  removeBackground: false,
};

describe('ResizeForm Component', () => {
  it('should render resize section', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    expect(screen.getByText(/📐 Redimensionar/i)).toBeInTheDocument();
  });

  it('should render width and height inputs', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const inputs = screen.getAllByPlaceholderText(/Ancho|Alto/i);
    expect(inputs).toHaveLength(2);
  });

  it('should display width value in input', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const widthInput = screen.getByPlaceholderText(/Ancho/i) as HTMLInputElement;
    expect(widthInput.value).toBe('800');
  });

  it('should display height value in input', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const heightInput = screen.getByPlaceholderText(/Alto/i) as HTMLInputElement;
    expect(heightInput.value).toBe('600');
  });



  it('should call onChange when width changes', async () => {
    const mockOnChange = vi.fn();

    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const widthInput = screen.getByPlaceholderText(/Ancho/i);

    fireEvent.change(widthInput, {
      target: { value: '1024' },
    });

    await waitFor(() => {
      expect(mockOnChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ width: 1024 })
      );
    });
  });

  it('should call onChange when height changes', async () => {
    const mockOnChange = vi.fn();

    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const heightInput = screen.getByPlaceholderText(/Alto/i);

    fireEvent.change(heightInput, {
      target: { value: '768' },
    });

    await waitFor(() => {
      expect(mockOnChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ height: 768 })
      );
    });
  });

  it('should render AI enhancement section', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    expect(screen.getByText(/🧠 Mejora con IA/i)).toBeInTheDocument();
  });

  it('should render enhancement checkbox', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    expect(screen.getByText(/Activar mejora de resolución/i)).toBeInTheDocument();
  });

  it('should show scale options when enhance is enabled', async () => {
    const enhancedOptions = { ...defaultOptions, enhance: true };
    const mockOnChange = vi.fn();

    render(
      <ResizeForm options={enhancedOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await waitFor(() => {
      expect(screen.getByText(/Mantener tamaño original deseado/i)).toBeInTheDocument();
    });
  });

  it('should not show scale options when enhance is disabled', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    // Should not find these elements when enhance is false
    const keepSizeLabel = screen.queryByText(/Mantener tamaño original deseado/i);
    expect(keepSizeLabel).not.toBeInTheDocument();
  });

  it('should toggle enhance checkbox', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const enhanceCheckbox = screen.getByText(/Activar mejora de resolución/i);
    await user.click(enhanceCheckbox);

    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({ enhance: true })
    );
  });

  it('should render advanced options component', () => {
    const mockOnChange = vi.fn();
    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    expect(screen.getByTestId('advanced-options')).toBeInTheDocument();
  });

  it('should handle empty width input', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const widthInput = screen.getByPlaceholderText(/Ancho/i);
    await user.clear(widthInput);

    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({ width: 0 })
    );
  });

  it('should handle empty height input', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <ResizeForm options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const heightInput = screen.getByPlaceholderText(/Alto/i);
    await user.clear(heightInput);

    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({ height: 0 })
    );
  });
});
