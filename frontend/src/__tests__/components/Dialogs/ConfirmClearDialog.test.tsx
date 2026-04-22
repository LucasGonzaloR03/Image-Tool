import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import { ConfirmClearDialog } from '../../../components/Dialogs/ConfirmClearDialog';
import { system } from '../../../theme';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ChakraProvider value={system}>{children}</ChakraProvider>
);

describe('ConfirmClearDialog Component', () => {
  it('should not render when open is false', () => {
    render(
      <ConfirmClearDialog
        open={false}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should render dialog when open is true', () => {
    render(
      <ConfirmClearDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should display confirmation message', () => {
    render(
      <ConfirmClearDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(
      screen.getByText(/¿Seguro que querés eliminar todas las imágenes\?/i)
    ).toBeInTheDocument();
  });

  it('should display warning message', () => {
    render(
      <ConfirmClearDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(
      screen.getByText(/Esta acción no se puede deshacer/i)
    ).toBeInTheDocument();
  });

  it('should render cancel button', () => {
    render(
      <ConfirmClearDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(
      screen.getByRole('button', { name: /Cancelar/i })
    ).toBeInTheDocument();
  });

  it('should render confirm button', () => {
    render(
      <ConfirmClearDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(
      screen.getByRole('button', { name: /^Limpiar$/i })
    ).toBeInTheDocument();
  });

  it('should call onClose when cancel button is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <ConfirmClearDialog
        open={true}
        onClose={onClose}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    await user.click(screen.getByRole('button', { name: /Cancelar/i }));

    expect(onClose).toHaveBeenCalled();
  });

  it('should call onConfirm when confirm button is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();

    render(
      <ConfirmClearDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />,
      { wrapper }
    );

    await user.click(screen.getByRole('button', { name: /^Limpiar$/i }));

    expect(onConfirm).toHaveBeenCalled();
  });

  it('should not call onConfirm when cancel is clicked', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    const user = userEvent.setup();

    render(
      <ConfirmClearDialog
        open={true}
        onClose={onClose}
        onConfirm={onConfirm}
      />,
      { wrapper }
    );

    await user.click(screen.getByRole('button', { name: /Cancelar/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('should show/hide dialog based on open prop', () => {
    const { rerender } = render(
      <ConfirmClearDialog
        open={false}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <ChakraProvider value={system}>
        <ConfirmClearDialog
          open={true}
          onClose={vi.fn()}
          onConfirm={vi.fn()}
        />
      </ChakraProvider>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should show and hide dialog when open prop changes', () => {
    const { rerender } = render(
      <ConfirmClearDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />,
      { wrapper }
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    rerender(
      <ChakraProvider value={system}>
        <ConfirmClearDialog
          open={false}
          onClose={vi.fn()}
          onConfirm={vi.fn()}
        />
      </ChakraProvider>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});