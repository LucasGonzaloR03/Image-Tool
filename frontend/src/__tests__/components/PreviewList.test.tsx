import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImagePreviewList } from '../../components/PreviewList';
import { ChakraProvider } from '@chakra-ui/react';
import type { ResizeOptions } from '../../types/image';
import { system } from '../../theme';

// Mock del componente hijo
vi.mock('../../components/ImagePreview', () => ({
  ImagePreview: ({ file }: { file: File }) => (
    <div data-testid={`preview-${file.name}`}>{file.name}</div>
  ),
}));

const renderWithChakra = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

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

describe('ImagePreviewList Component', () => {
  it('should show message when no files', () => {
    renderWithChakra(
      <ImagePreviewList files={[]} options={defaultOptions} />
    );

    expect(
      screen.getByText(/No hay imágenes cargadas/i)
    ).toBeInTheDocument();
  });

  it('should render files up to ITEMS_PER_PAGE (6)', () => {
    const files = Array.from({ length: 6 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    files.forEach((file) => {
      expect(
        screen.getByTestId(`preview-${file.name}`)
      ).toBeInTheDocument();
    });
  });

  it('should not show pagination when items <= 6', () => {
    const files = Array.from({ length: 5 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    expect(
      screen.queryByLabelText(/Siguiente/i)
    ).not.toBeInTheDocument();
  });

  it('should show pagination when items > 6', () => {
    const files = Array.from({ length: 7 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    expect(
      screen.getByLabelText(/Siguiente/i)
    ).toBeInTheDocument();
  });

  it('should display first 6 items on page 1', () => {
    const files = Array.from({ length: 12 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    for (let i = 0; i < 6; i++) {
      expect(
        screen.getByTestId(`preview-image${i}.jpg`)
      ).toBeInTheDocument();
    }
  });

  it('should not display items from page 2 initially', () => {
    const files = Array.from({ length: 12 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    expect(
      screen.queryByTestId('preview-image6.jpg')
    ).not.toBeInTheDocument();
  });

  it('should navigate to next page', async () => {
    const user = userEvent.setup();

    const files = Array.from({ length: 12 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    const nextButton = screen.getByLabelText(/Siguiente/i);
    await user.click(nextButton);

    await waitFor(() => {
      expect(
        screen.getByTestId('preview-image6.jpg')
      ).toBeInTheDocument();
    });
  });

  it('should navigate to previous page', async () => {
    const user = userEvent.setup();

    const files = Array.from({ length: 12 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    const nextButton = screen.getByLabelText(/Siguiente/i);
    await user.click(nextButton);

    await waitFor(() => {
      expect(
        screen.getByTestId('preview-image6.jpg')
      ).toBeInTheDocument();
    });

    const prevButton = screen.getByLabelText(/Anterior/i);
    await user.click(prevButton);

    await waitFor(() => {
      expect(
        screen.getByTestId('preview-image0.jpg')
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId('preview-image6.jpg')
      ).not.toBeInTheDocument();
    });
  });

  it('should calculate correct number of pages', () => {
    const files = Array.from({ length: 13 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    expect(
      screen.getByLabelText(/Siguiente/i)
    ).toBeInTheDocument();
  });

  it('should handle single item', () => {
    const files = [new File([''], 'image.jpg')];

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    expect(
      screen.getByTestId('preview-image.jpg')
    ).toBeInTheDocument();

    expect(
      screen.queryByLabelText(/Siguiente|Anterior/i)
    ).not.toBeInTheDocument();
  });

  it('should handle exactly ITEMS_PER_PAGE items', () => {
    const files = Array.from({ length: 6 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    files.forEach((file) => {
      expect(
        screen.getByTestId(`preview-${file.name}`)
      ).toBeInTheDocument();
    });

    expect(
      screen.queryByLabelText(/Siguiente/i)
    ).not.toBeInTheDocument();
  });

  it('should update preview when options change', () => {
    const files = Array.from({ length: 3 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    const { rerender } = renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    const newOptions = { ...defaultOptions, width: 1024 };

    rerender(
      <ChakraProvider value={system}>
        <ImagePreviewList files={files} options={newOptions} />
      </ChakraProvider>
    );

    files.forEach((file) => {
      expect(
        screen.getByTestId(`preview-${file.name}`)
      ).toBeInTheDocument();
    });
  });

  it('should handle large number of files', () => {
    const files = Array.from({ length: 50 }, (_, i) =>
      new File([''], `image${i}.jpg`)
    );

    renderWithChakra(
      <ImagePreviewList files={files} options={defaultOptions} />
    );

    for (let i = 0; i < 6; i++) {
      expect(
        screen.getByTestId(`preview-image${i}.jpg`)
      ).toBeInTheDocument();
    }

    expect(
      screen.getByLabelText(/Siguiente/i)
    ).toBeInTheDocument();
  });
});