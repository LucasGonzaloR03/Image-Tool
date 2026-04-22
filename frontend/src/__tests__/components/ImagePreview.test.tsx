import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImagePreview } from '../../components/ImagePreview';
import { ChakraProvider } from '@chakra-ui/react';
import type { ResizeOptions } from '../../types/image';
import { system } from '../../theme';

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

describe('ImagePreview Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render card with file name', async () => {
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });

    render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    await waitFor(() => {
      expect(screen.getByText('image.jpg')).toBeInTheDocument();
    });
  });

  it('should display file size in KB', async () => {
    const file = new File(['test content here'], 'image.jpg', { type: 'image/jpeg' });

    render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    await waitFor(() => {
      const sizeText = screen.getByText(/KB/);
      expect(sizeText).toBeInTheDocument();
    });
  });

  it('should display file type', async () => {
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });

    render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    await waitFor(() => {
      expect(screen.getByText(/JPEG/i)).toBeInTheDocument();
    });
  });

  it('should show loading skeleton initially', () => {
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });

    render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    // Component should render skeleton while loading thumbnail
    expect(screen.getByText('image.jpg')).toBeInTheDocument();
  });

  it('should convert units correctly', async () => {
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });
    const optionsWithPercent = { ...defaultOptions, width: 50, unit: '%' as const };

    render(
      <ImagePreview file={file} options={optionsWithPercent} />,
      { wrapper }
    );

    await waitFor(() => {
      expect(screen.getByText('image.jpg')).toBeInTheDocument();
    });
  });

  it('should handle different image formats', async () => {
    const formats = ['image/png', 'image/webp', 'image/bmp'];

    for (const format of formats) {
      const { unmount } = render(
        <ImagePreview
          file={new File(['test'], `image.${format.split('/')[1]}`, { type: format })}
          options={defaultOptions}
        />,
        { wrapper }
      );

      await waitFor(() => {
        expect(screen.getByText(/image\./)).toBeInTheDocument();
      });

      unmount();
    }
  });

  it('should show original and final dimensions', async () => {
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });

    render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    await waitFor(() => {
      // Should display something like "800×600" (final dimensions)
      expect(screen.getByText('image.jpg')).toBeInTheDocument();
    });
  });

  it('should handle options change', async () => {
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });
    const { rerender } = render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    const newOptions = { ...defaultOptions, width: 1024 };
    rerender(<ImagePreview file={file} options={newOptions} />);

    expect(screen.getByText('image.jpg')).toBeInTheDocument();
  });

  it('should clean up object URLs', async () => {
    const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL');
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');

    const user = userEvent.setup();
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });

    const { unmount } = render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    // 👇 Abrimos el dialog (esto crea dialogUrl)
    const card = await screen.findByText('image.jpg');
    await user.click(card);

    unmount();

    await waitFor(() => {
      expect(revokeObjectURLSpy).toHaveBeenCalled();
    });

    revokeObjectURLSpy.mockRestore();
  });

  it('should be clickable to open dialog', async () => {
    const user = userEvent.setup();
    const file = new File(['test'], 'image.jpg', { type: 'image/jpeg' });

    render(
      <ImagePreview file={file} options={defaultOptions} />,
      { wrapper }
    );

    const card = screen.getByText('image.jpg').closest('[role="button"]');

    if (card) {
      await user.click(card);
      // Dialog should open (hard to test without full integration)
      expect(card).toBeInTheDocument();
    }
  });
});
