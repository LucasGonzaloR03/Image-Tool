import pytest
from fastapi.testclient import TestClient
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(__file__))

# Mock environment variables
os.environ['GATEWAY_API_KEY'] = 'test-api-key'
os.environ['UPSCALE_SERVICE_URL'] = 'http://localhost:10001/upscale'
os.environ['REMOVEBG_SERVICE_URL'] = 'http://localhost:10002/remove-bg'
os.environ['UPSCALE_API_KEY'] = 'test-upscale-key'
os.environ['REMOVEBG_API_KEY'] = 'test-removebg-key'
os.environ['BACKEND_NODE_URL'] = 'http://localhost:3001'


@pytest.fixture
def client():
    """Create test client for FastAPI app"""
    from main import app
    return TestClient(app)


@pytest.fixture
def valid_headers():
    """Return valid API headers for testing"""
    return {'X-API-Key': os.environ['GATEWAY_API_KEY']}


@pytest.fixture
def invalid_headers():
    """Return invalid API headers for testing"""
    return {'X-API-Key': 'invalid-key'}
