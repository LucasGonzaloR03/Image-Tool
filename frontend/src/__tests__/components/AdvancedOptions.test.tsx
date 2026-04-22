import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AdvancedOptions } from '../../components/AdvancedOptions';
import { ChakraProvider } from '@chakra-ui/react';
import type { ResizeOptions } from '../../types/image';
import { system } from '../../theme';

// 🔥 FIX GLOBAL ResizeObserver (clave)
beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  // @ts-ignore
  global.ResizeObserver = ResizeObserverMock;
});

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

describe('AdvancedOptions Component', () => {
  it('should render accordion button', () => {
    const mockOnChange = vi.fn();
    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    expect(screen.getByText(/Opciones avanzadas/i)).toBeInTheDocument();
  });

  it('should toggle accordion when clicked', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    const button = screen.getByText(/Opciones avanzadas/i);
    expect(screen.queryByText(/Formato de salida/i)).not.toBeInTheDocument();

    await user.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Formato de salida/i)).toBeInTheDocument();
    });
  });

  it('should show format options when open', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));
    await user.click(screen.getByRole('combobox'));

    const options = await screen.findAllByRole('option');

    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent('PNG (con transparencia)');
    expect(options[1]).toHaveTextContent('JPG (con compresión)');
    expect(options[2]).toHaveTextContent('WEBP (moderno)');
  });

  it('should show quality slider for JPG format', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));

    await waitFor(() => {
      expect(screen.getByText(/Calidad/i)).toBeInTheDocument();
    });
  });

  it('should show quality slider for WebP format', async () => {
    const mockOnChange = vi.fn();
    const webpOptions = { ...defaultOptions, format: 'webp' as const };
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={webpOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));

    await waitFor(() => {
      expect(screen.getByText(/Calidad/i)).toBeInTheDocument();
    });
  });

  it('should not show quality slider for PNG format', async () => {
    const mockOnChange = vi.fn();
    const pngOptions = { ...defaultOptions, format: 'png' as const };
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={pngOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));

    await waitFor(() => {
      expect(screen.queryByText(/Calidad/i)).not.toBeInTheDocument();
    });
  });

  it('should show remove background option for PNG', async () => {
    const mockOnChange = vi.fn();
    const pngOptions = { ...defaultOptions, format: 'png' as const };
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={pngOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));

    await waitFor(() => {
      expect(screen.getByText(/Quitar fondo/i)).toBeInTheDocument();
    });
  });

  it('should not show remove background for JPG/WebP', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));

    await waitFor(() => {
      expect(screen.queryByText(/Quitar fondo/i)).not.toBeInTheDocument();
    });
  });

  it('should show preset buttons', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));

    await waitFor(() => {
      expect(screen.getByText(/Instagram/i)).toBeInTheDocument();
      expect(screen.getByText(/HD \(1920×1080\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Original/i)).toBeInTheDocument();
    });
  });

  it('should apply Instagram preset', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));
    await user.click(screen.getByText(/Instagram/i));

    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({
        width: 1080,
        height: 1080,
      })
    );
  });

  it('should apply HD preset', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));
    await user.click(screen.getByText(/HD/i));

    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({
        width: 1920,
        height: 1080,
      })
    );
  });

  it('should show aspect ratio checkbox', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(
      <AdvancedOptions options={defaultOptions} onChange={mockOnChange} />,
      { wrapper }
    );

    await user.click(screen.getByText(/Opciones avanzadas/i));

    await waitFor(() => {
      expect(
        screen.getByText(/Mantener relación de aspecto/i)
      ).toBeInTheDocument();
    });
  });
});