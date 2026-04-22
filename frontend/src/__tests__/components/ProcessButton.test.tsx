import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProcessButton } from '../../components/ProcessButton';
import { ChakraProvider } from '@chakra-ui/react';
import type { ResizeOptions } from '../../types/image';
import { system } from '../../theme';

vi.mock('../../services/api', () => ({
  uploadImages: vi.fn(),
  downdloadProcessedImages: vi.fn(),
}));

vi.mock('../../hooks/useProgress', () => ({
  useProgress: vi.fn(() => ({
    progress: 0,
    isComplete: false,
    failures: [],
    reset: vi.fn(),
    zipUrl: null,
  })),
}));

vi.mock('../ui/toaster', () => ({
  toaster: {
    create: vi.fn(),
  },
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

describe('ProcessButton Component', () => {
  let mockSetGlobalLoading: (value: boolean) => void;

  beforeEach(() => {
    vi.clearAllMocks();
    mockSetGlobalLoading = vi.fn<(value: boolean) => void>()
  });

  it('should render button with correct text', () => {
    render(
      <ProcessButton
        files={[]}
        options={defaultOptions}
        setGlobalLoading={mockSetGlobalLoading}
      />,
      { wrapper }
    );

    expect(screen.getByText(/Procesar imágenes/i)).toBeInTheDocument();
  });

  it('should disable button when no files', () => {
    render(
      <ProcessButton
        files={[]}
        options={defaultOptions}
        setGlobalLoading={mockSetGlobalLoading}
      />,
      { wrapper }
    );

    const button = screen.getByText(/Procesar imágenes/i).closest('button');
    expect(button).toBeDisabled();
  });

  it('should enable button when files are present', () => {
    const files = [new File([''], 'test.jpg', { type: 'image/jpeg' })];
    render(
      <ProcessButton
        files={files}
        options={defaultOptions}
        setGlobalLoading={mockSetGlobalLoading}
      />,
      { wrapper }
    );

    const button = screen.getByText(/Procesar imágenes/i).closest('button');
    expect(button).not.toBeDisabled();
  });

  it('should show loading state while processing', async () => {
    const files = [new File([''], 'test.jpg', { type: 'image/jpeg' })];

    let resolvePromise: any;
    const uploadPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    const { uploadImages } = await import('../../services/api');
    vi.mocked(uploadImages).mockReturnValue(uploadPromise as any);

    const user = userEvent.setup();

    render(
      <ProcessButton
        files={files}
        options={defaultOptions}
        setGlobalLoading={mockSetGlobalLoading}
      />,
      { wrapper }
    );

    const button = screen.getByRole('button', { name: /Procesar imágenes/i });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    resolvePromise({ jobId: 'job-123' });
  });

  it('should display progress bar while loading', async () => {
    const files = [new File([''], 'test.jpg', { type: 'image/jpeg' })];

    let resolvePromise: any;
    const uploadPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    const { uploadImages } = await import('../../services/api');
    vi.mocked(uploadImages).mockReturnValue(uploadPromise as any);

    const user = userEvent.setup();

    render(
      <ProcessButton
        files={files}
        options={defaultOptions}
        setGlobalLoading={mockSetGlobalLoading}
      />,
      { wrapper }
    );

    const button = screen.getByRole('button', { name: /Procesar imágenes/i });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.getByText(/0%/)).toBeInTheDocument();
    });

    resolvePromise({ jobId: 'job-123' });
  });

  it('should call setGlobalLoading callback', async () => {
    const files = [new File([''], 'test.jpg', { type: 'image/jpeg' })];
    const { uploadImages } = await import('../../services/api');
    vi.mocked(uploadImages).mockResolvedValue({ jobId: 'job-123' });

    const user = userEvent.setup();
    render(
      <ProcessButton
        files={files}
        options={defaultOptions}
        setGlobalLoading={mockSetGlobalLoading}
      />,
      { wrapper }
    );

    const button = screen.getByText(/Procesar imágenes/i).closest('button');
    await user.click(button!);

    expect(mockSetGlobalLoading).toHaveBeenCalledWith(true);
  });

  it('should handle upload error gracefully', async () => {
    const files = [new File([''], 'test.jpg', { type: 'image/jpeg' })];
    const { uploadImages } = await import('../../services/api');
    vi.mocked(uploadImages).mockRejectedValue(new Error('Upload failed'));

    const user = userEvent.setup();
    render(
      <ProcessButton
        files={files}
        options={defaultOptions}
        setGlobalLoading={mockSetGlobalLoading}
      />,
      { wrapper }
    );

    const button = screen.getByText(/Procesar imágenes/i).closest('button');
    await user.click(button!);

    await waitFor(() => {
      expect(mockSetGlobalLoading).toHaveBeenCalledWith(false);
    });
  });
});
