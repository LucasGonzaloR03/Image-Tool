import { jest } from '@jest/globals';

// Global test setup
process.env.NODE_ENV = 'test';
process.env.API_KEY = 'test-api-key';
process.env.PYTHON_GATEWAY_URL = 'http://localhost:8000/process';
process.env.PYTHON_GATEWAY_API_KEY = 'test-gateway-key';

// Mock console
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
};