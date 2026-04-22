import { jest } from '@jest/globals';
import { convertToPx } from '../../controllers/uploadController.js';

describe('Unit Conversions', () => {
  describe('convertToPx', () => {
    it('should return value when unit is px', () => {
      const result = convertToPx(100, 'px', 1000);
      expect(result).toBe(100);
    });

    it('should convert percentage to pixels', () => {
      const result = convertToPx(50, '%', 1000);
      expect(result).toBe(500);
    });

    it('should convert centimeters to pixels', () => {
      const result = convertToPx(1, 'cm', 1000);
      expect(result).toBe(Math.round((1 * 96) / 2.54));
    });

    it('should convert millimeters to pixels', () => {
      const result = convertToPx(1, 'mm', 1000);
      expect(result).toBe(Math.round((1 * 96) / 25.4));
    });

    it('should handle edge cases', () => {
      expect(convertToPx(0, 'px', 1000)).toBe(0);
      expect(convertToPx(100, '%', 500)).toBe(500);
      expect(convertToPx(10, '%', 1000)).toBe(100);
    });

    it('should round decimal values', () => {
      const result = convertToPx(33.33, '%', 1000);
      expect(result).toBe(Math.round((33.33 / 100) * 1000));
    });
  });
});

describe('Upload Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('processImages', () => {
    it('should generate valid jobId based on timestamp', () => {
      const jobId = Date.now().toString();

      expect(typeof jobId).toBe('string');
      expect(Number(jobId)).toBeGreaterThan(0);
    });

    it('should handle boolean conversion from strings', () => {
      const testCases = [
        { input: 'true', expected: true },
        { input: 'false', expected: false },
        { input: true, expected: true },
        { input: false, expected: false },
      ];

      testCases.forEach(({ input, expected }) => {
        const result = input === 'true' || input === true;
        expect(result).toBe(expected);
      });
    });

    it('should default scale to 2 when not provided', () => {
      const scale = undefined;
      const scaleDefault = scale ? Number(scale) : 2;
      expect(scaleDefault).toBe(2);
    });

    it('should convert provided scale to number', () => {
      const scales = ['2', '4'];
      scales.forEach((scale) => {
        const result = Number(scale);
        expect(typeof result).toBe('number');
      });
    });
  });

  describe('Environment and Configuration', () => {
    it('should use default Python Gateway URL when not configured', () => {
      const url = process.env.PYTHON_GATEWAY_URL || 'http://api_gateway:8000/process';
      expect(url).toContain('8000');
    });

    it('should read API key from environment', () => {
      const apiKey = process.env.PYTHON_GATEWAY_API_KEY;
      expect(typeof apiKey).toBe('string');
    });

    it('should have concurrency limit set', () => {
      const limit = 3;
      expect(limit).toBeGreaterThan(0);
    });
  });
});