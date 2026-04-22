import pytest
from fastapi.testclient import TestClient
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(__file__))

# Mock environment variables
os.environ['API_KEY'] = 'test-api-key'
os.environ['OMP_NUM_THREADS'] = '1'
os.environ['OMP_THREAD_LIMIT'] = '1'


@pytest.fixture
def client():
    """Create test client for FastAPI app"""
    from main import app
    return TestClient(app)


@pytest.fixture
def valid_headers():
    """Return valid API headers for testing"""
    return {'X-API-Key': os.environ['API_KEY']}


@pytest.fixture
def invalid_headers():
    """Return invalid API headers for testing"""
    return {'X-API-Key': 'invalid-key'}


@pytest.fixture
def sample_image_bytes():
    """Return sample PNG image bytes for testing"""
    # Minimal 1x1 PNG
    png_bytes = (
        b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00'
        b'\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc'
        b'\xf8\x0f\x00\x00\x01\x01\x00\x05\x18*\xda\xb5\x00\x00\x00\x00IEND'
        b'\xaeB`\x82'
    )
    return png_bytes
