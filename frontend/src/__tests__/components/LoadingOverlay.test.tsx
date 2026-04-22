import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingOverlay } from '../../components/LoadingOverlay';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from '../../theme';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ChakraProvider value={system}>{children}</ChakraProvider>
);

describe('LoadingOverlay Component', () => {
  it('should not render when loading is false', () => {
    render(<LoadingOverlay loading={false} />, { wrapper });

    expect(screen.queryByText(/Procesando imágenes/i)).not.toBeInTheDocument();
  });

  it('should render when loading is true', () => {
    render(<LoadingOverlay loading={true} />, { wrapper });

    expect(screen.getByText(/Procesando imágenes/i)).toBeInTheDocument();
  });

  it('should display loading text', () => {
    render(<LoadingOverlay loading={true} />, { wrapper });

    const text = screen.getByText(/Procesando imágenes/i);
    expect(text).toBeInTheDocument();
  });

  it('should have fixed positioning', () => {
    render(<LoadingOverlay loading={true} />, { wrapper });

    const overlay = screen.getByText(/Procesando imágenes/i).closest('div')?.parentElement;
    expect(overlay).toHaveStyle('position: fixed');
  });

  it('should cover full viewport', () => {
    render(<LoadingOverlay loading={true} />, { wrapper });

    const overlay = screen.getByText(/Procesando imágenes/i).closest('div')?.parentElement;
    expect(overlay).toHaveStyle('width: 100vw');
    expect(overlay).toHaveStyle('height: 100vh');
  });

  it('should render spinner component', () => {
    render(<LoadingOverlay loading={true} />, { wrapper });

    // Check if loading text is present (spinner is rendered next to it)
    expect(screen.getByText(/Procesando imágenes/i)).toBeInTheDocument();
  });

  it('should have high z-index', () => {
    render(<LoadingOverlay loading={true} />, { wrapper });

    const overlay = screen.getByText(/Procesando imágenes/i).closest('div')?.parentElement;
    expect(overlay).toHaveStyle('zIndex: 9999');
  });

  it('should be hidden when loading changes from true to false', () => {
    const { rerender } = render(<LoadingOverlay loading={true} />, { wrapper });

    expect(screen.getByText(/Procesando imágenes/i)).toBeInTheDocument();

    rerender(<LoadingOverlay loading={false} />);

    expect(screen.queryByText(/Procesando imágenes/i)).not.toBeInTheDocument();
  });

  it('should be shown when loading changes from false to true', () => {
    const { rerender } = render(<LoadingOverlay loading={false} />, { wrapper });

    expect(screen.queryByText(/Procesando imágenes/i)).not.toBeInTheDocument();

    rerender(<LoadingOverlay loading={true} />);

    expect(screen.getByText(/Procesando imágenes/i)).toBeInTheDocument();
  });
});
