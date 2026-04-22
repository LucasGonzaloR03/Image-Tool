import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FileUpload } from '../../components/FileUploader';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from '../../theme';
import userEvent from '@testing-library/user-event';

// Wrapper para Chakra UI
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ChakraProvider value={system}>{children}</ChakraProvider>
);

describe('FileUploader Component', () => {
  it('should render upload area with text', () => {
    const mockSetFiles = vi.fn();
    render(<FileUpload files={[]} setFiles={mockSetFiles} />, { wrapper });

    expect(screen.getByText(/Arrastrá imágenes acá/i)).toBeInTheDocument();
    expect(screen.getByText(/o hacé click para seleccionar/i)).toBeInTheDocument();
  });

  it('should display file count badge', () => {
    const mockSetFiles = vi.fn();
    const files = [new File([''], 'test.png', { type: 'image/png' })];

    render(<FileUpload files={files} setFiles={mockSetFiles} />, { wrapper });

    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('should display 0 when no files are uploaded', () => {
    const mockSetFiles = vi.fn();
    render(<FileUpload files={[]} setFiles={mockSetFiles} />, { wrapper });

    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('should call setFiles when files are selected via input', async () => {
    const mockSetFiles = vi.fn();
    const user = userEvent.setup();

    render(<FileUpload files={[]} setFiles={mockSetFiles} />, { wrapper });

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['test'], 'test.png', { type: 'image/png' });

    await user.upload(fileInput, file);

    await waitFor(() => {
      expect(mockSetFiles).toHaveBeenCalled();
    });
  });

  it('should handle drag over event', async () => {
    const mockSetFiles = vi.fn();
    render(<FileUpload files={[]} setFiles={mockSetFiles} />, { wrapper });

    const dropZone = screen.getByText(/Arrastrá imágenes acá/i).closest('div');

    fireEvent.dragOver(dropZone!, { preventDefault: vi.fn() });

    await waitFor(() => {
      expect(dropZone).toHaveStyle({ borderColor: 'brand.500' });
    });
  });

  it('should call setFiles on drop event', () => {
    const mockSetFiles = vi.fn();
    render(<FileUpload files={[]} setFiles={mockSetFiles} />, { wrapper });

    const dropZone = screen.getByText(/Arrastrá imágenes acá/i).closest('div');
    const file = new File(['test'], 'test.png', { type: 'image/png' });

    fireEvent.drop(dropZone!, {
      preventDefault: vi.fn(),
      dataTransfer: { files: [file] },
    });

    expect(mockSetFiles).toHaveBeenCalledWith([file]);
  });

  it('should disable clear button when no files', () => {
    const mockSetFiles = vi.fn();
    render(<FileUpload files={[]} setFiles={mockSetFiles} />, { wrapper });

    const clearButton = screen.getByText(/Limpiar todo/i).closest('button');
    expect(clearButton).toBeDisabled();
  });

  it('should enable clear button when files exist', () => {
    const mockSetFiles = vi.fn();
    const files = [new File([''], 'test.png', { type: 'image/png' })];

    render(<FileUpload files={files} setFiles={mockSetFiles} />, { wrapper });

    const clearButton = screen.getByText(/Limpiar todo/i).closest('button');
    expect(clearButton).not.toBeDisabled();
  });

  it('should open confirm dialog when clear button is clicked', async () => {
    const mockSetFiles = vi.fn();
    const files = [new File([''], 'test.png', { type: 'image/png' })];
    const user = userEvent.setup();

    render(<FileUpload files={files} setFiles={mockSetFiles} />, { wrapper });

    const clearButton = screen.getByText(/Limpiar todo/i).closest('button');
    await user.click(clearButton!);

    // Dialog should appear
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  it('should call onClear callback when custom handler provided', async () => {
    const mockSetFiles = vi.fn();
    const mockOnClear = vi.fn();
    const files = [new File([''], 'test.png', { type: 'image/png' })];
    const user = userEvent.setup();

    render(
      <FileUpload files={files} setFiles={mockSetFiles} onClear={mockOnClear} />,
      { wrapper }
    );

    const clearButton = screen.getByRole('button', { name: /Limpiar todo/i });
    await user.click(clearButton);

    // Confirm dialog
    const confirmButton = await screen.findByRole('button', { name: /^Limpiar$/i });
    await user.click(confirmButton);

    expect(mockOnClear).toHaveBeenCalled();
  });
});
