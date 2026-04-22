import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { uploadImages, downdloadProcessedImages } from '../../services/api';
import type { ResizeOptions } from '../../types/image';

vi.mock('axios');
const mockedAxios = axios as any;

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('uploadImages', () => {
    it('should upload images with correct FormData', async () => {
      const mockResponse = { data: { jobId: 'job-123' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      const file1 = new File(['test1'], 'image1.png', { type: 'image/png' });
      const file2 = new File(['test2'], 'image2.jpg', { type: 'image/jpeg' });
      const options: ResizeOptions = {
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

      const result = await uploadImages([file1, file2], options);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/upload',
        expect.any(FormData),
        { headers: {} }
      );
      expect(result).toEqual({ jobId: 'job-123' });
    });

    it('should include API key in headers if available', async () => {
      const mockResponse = { data: { jobId: 'job-123' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      // Mock environment variable
      import.meta.env.VITE_API_KEY = 'test-api-key';

      const file = new File(['test'], 'image.png', { type: 'image/png' });
      const options: ResizeOptions = {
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

      await uploadImages([file], options);

      const callArgs = mockedAxios.post.mock.calls[0];
      expect(callArgs[2].headers['X-API-Key']).toBe('test-api-key');

      delete import.meta.env.VITE_API_KEY;
    });

    it('should handle upload error', async () => {
      const errorMessage = 'Upload failed';
      mockedAxios.post.mockRejectedValue(new Error(errorMessage));

      const file = new File(['test'], 'image.png', { type: 'image/png' });
      const options: ResizeOptions = {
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

      await expect(uploadImages([file], options)).rejects.toThrow(errorMessage);
    });

    it('should convert boolean values to strings in FormData', async () => {
      const mockResponse = { data: { jobId: 'job-123' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      const file = new File(['test'], 'image.png', { type: 'image/png' });
      const options: ResizeOptions = {
        width: 800,
        height: 600,
        unit: 'px',
        enhance: true,
        scale: 4,
        keepSize: true,
        format: 'png',
        keepAspectRatio: false,
        quality: 100,
        removeBackground: true,
      };

      await uploadImages([file], options);

      const formData = mockedAxios.post.mock.calls[0][1];
      expect(formData.get('enhance')).toBe('true');
      expect(formData.get('removeBackground')).toBe('true');
      expect(formData.get('scale')).toBe('4');
    });
  });

  describe('downdloadProcessedImages', () => {
    it('should download processed images with blob response', async () => {
      const mockBlob = new Blob(['image data'], { type: 'application/zip' });
      mockedAxios.get.mockResolvedValue({ data: mockBlob });

      const result = await downdloadProcessedImages('job-123');

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:3001/api/download/job-123',
        {
          responseType: 'blob',
          headers: {},
        }
      );
      expect(result).toEqual(mockBlob);
    });

    it('should include API key in download headers if available', async () => {
      const mockBlob = new Blob(['image data'], { type: 'application/zip' });
      mockedAxios.get.mockResolvedValue({ data: mockBlob });

      import.meta.env.VITE_API_KEY = 'test-api-key';

      await downdloadProcessedImages('job-123');

      const callArgs = mockedAxios.get.mock.calls[0];
      expect(callArgs[1].headers['X-API-Key']).toBe('test-api-key');

      delete import.meta.env.VITE_API_KEY;
    });

    it('should handle download error', async () => {
      const errorMessage = 'Download failed';
      mockedAxios.get.mockRejectedValue(new Error(errorMessage));

      await expect(downdloadProcessedImages('invalid-id')).rejects.toThrow(
        errorMessage
      );
    });

    it('should return 404 error when job not found', async () => {
      mockedAxios.get.mockRejectedValue({
        response: { status: 404, data: { error: 'Job not found' } },
      });

      await expect(downdloadProcessedImages('non-existent-id')).rejects.toThrow();
    });
  });

  describe('ResizeOptions handling', () => {
    it('should handle all supported formats', async () => {
      const mockResponse = { data: { jobId: 'job-123' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      const formats: Array<'jpg' | 'png' | 'webp'> = ['jpg', 'png', 'webp'];

      for (const format of formats) {
        const file = new File(['test'], 'image.png', { type: 'image/png' });
        const options: ResizeOptions = {
          width: 800,
          height: 600,
          unit: 'px',
          enhance: false,
          scale: 2,
          keepSize: false,
          format,
          keepAspectRatio: true,
          quality: 80,
          removeBackground: false,
        };

        await uploadImages([file], options);

        const formData = mockedAxios.post.mock.calls[0][1];
        expect(formData.get('format')).toBe(format);

        vi.clearAllMocks();
      }
    });

    it('should handle all supported units', async () => {
      const mockResponse = { data: { jobId: 'job-123' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      const units: Array<'px' | '%' | 'cm' | 'mm'> = ['px', '%', 'cm', 'mm'];

      for (const unit of units) {
        const file = new File(['test'], 'image.png', { type: 'image/png' });
        const options: ResizeOptions = {
          width: 800,
          height: 600,
          unit,
          enhance: false,
          scale: 2,
          keepSize: false,
          format: 'jpg',
          keepAspectRatio: true,
          quality: 80,
          removeBackground: false,
        };

        await uploadImages([file], options);

        const formData = mockedAxios.post.mock.calls[0][1];
        expect(formData.get('unit')).toBe(unit);

        vi.clearAllMocks();
      }
    });
  });
});
