import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useProgress } from '../../hooks/useProgress';

// 👉 referencia a la última instancia creada del mock
let lastWebSocketInstance: any = null;

// 👉 Mock global de WebSocket (simple y reutilizable)
class MockWebSocket {
  url: string;
  readyState: number = 1;
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;

  constructor(url: string) {
    this.url = url;
    lastWebSocketInstance = this;
  }

  send() {}

  close() {
    this.readyState = 3;
    this.onclose?.();
  }
}

// 👉 lo registramos UNA sola vez
vi.stubGlobal('WebSocket', MockWebSocket);

describe('useProgress Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    lastWebSocketInstance = null;
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useProgress());

    expect(result.current.progress).toBe(0);
    expect(result.current.isComplete).toBe(false);
    expect(result.current.failures).toEqual([]);
    expect(result.current.zipUrl).toBeNull();
  });

  it('should not connect to WebSocket if jobId is not provided', () => {
    renderHook(() => useProgress(undefined));

    expect(lastWebSocketInstance).toBeNull();
  });

  it('should create WebSocket connection with jobId', () => {
    const { unmount } = renderHook(() => useProgress('job-123'));

    expect(lastWebSocketInstance).not.toBeNull();
    expect(lastWebSocketInstance.url).toContain('job-123');

    unmount();
  });

  it('should update progress on WebSocket message', async () => {
    const { result } = renderHook(() => useProgress('job-123'));

    act(() => {
      lastWebSocketInstance?.onmessage?.({
        data: JSON.stringify({ progress: 50 }),
      });
    });

    await waitFor(() => {
      expect(result.current.progress).toBe(50);
    });
  });

  it('should handle failure messages', async () => {
    const { result } = renderHook(() => useProgress('job-123'));

    act(() => {
      lastWebSocketInstance?.onmessage?.({
        data: JSON.stringify({
          progress: 30,
          failed: 'image1.jpg',
        }),
      });
    });

    await waitFor(() => {
      expect(result.current.failures).toContain('image1.jpg');
    });
  });

  it('should handle multiple failure messages', async () => {
    const { result } = renderHook(() => useProgress('job-123'));

    act(() => {
      lastWebSocketInstance?.onmessage?.({
        data: JSON.stringify({ progress: 30, failed: 'image1.jpg' }),
      });
      lastWebSocketInstance?.onmessage?.({
        data: JSON.stringify({ progress: 60, failed: 'image2.jpg' }),
      });
    });

    await waitFor(() => {
      expect(result.current.failures).toHaveLength(2);
      expect(result.current.failures).toContain('image1.jpg');
      expect(result.current.failures).toContain('image2.jpg');
    });
  });

  it('should mark as complete and return zipUrl on completion', async () => {
    const { result } = renderHook(() => useProgress('job-123'));

    act(() => {
      lastWebSocketInstance?.onmessage?.({
        data: JSON.stringify({
          progress: 100,
          complete: true,
          zipUrl: 'http://example.com/job-123.zip',
        }),
      });
    });

    await waitFor(() => {
      expect(result.current.isComplete).toBe(true);
      expect(result.current.zipUrl).toBe('http://example.com/job-123.zip');
      expect(result.current.progress).toBe(100);
    });
  });

  it('should reset state when reset is called', async () => {
    const { result } = renderHook(() => useProgress('job-123'));

    act(() => {
      lastWebSocketInstance?.onmessage?.({
        data: JSON.stringify({ progress: 100, complete: true }),
      });
    });

    await waitFor(() => {
      expect(result.current.isComplete).toBe(true);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.progress).toBe(0);
    expect(result.current.isComplete).toBe(false);
    expect(result.current.failures).toEqual([]);
  });

  it('should close WebSocket on unmount', () => {
    const closeSpy = vi.spyOn(MockWebSocket.prototype, 'close');

    const { unmount } = renderHook(() => useProgress('job-123'));

    unmount();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should handle WebSocket errors', () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    renderHook(() => useProgress('job-123'));

    act(() => {
      lastWebSocketInstance?.onerror?.();
    });

    expect(consoleErrorSpy).toHaveBeenCalledWith('WebSocket error');

    consoleErrorSpy.mockRestore();
  });
});