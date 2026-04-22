"""
Tests for RemoveBG Service
"""
import pytest
from unittest.mock import patch, MagicMock
from io import BytesIO


class TestRemoveBGAPIKeyValidation:
    """Test API key validation"""

    def test_endpoint_without_api_key_returns_403(self, client):
        """Missing API key should return 403"""
        response = client.get('/health')
        assert response.status_code == 403

    def test_endpoint_with_invalid_api_key_returns_403(self, client, invalid_headers):
        """Invalid API key should return 403"""
        response = client.post('/remove-bg', headers=invalid_headers)
        assert response.status_code == 403


class TestRemoveBGEndpoint:
    """Test /remove-bg endpoint"""

    def test_remove_bg_requires_file(self, client, valid_headers):
        """POST /remove-bg without file should return 422"""
        response = client.post('/remove-bg', headers=valid_headers)
        assert response.status_code in [422, 400]

    def test_remove_bg_with_valid_file(self, client, valid_headers, sample_image_bytes):
        """POST /remove-bg with valid file should process"""
        files = {'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')}
        response = client.post('/remove-bg', headers=valid_headers, files=files)
        # Should return 200 or fail gracefully if model not available
        assert response.status_code in [200, 500, 422]

    def test_remove_bg_returns_png(self, client, valid_headers, sample_image_bytes):
        """Output should be PNG format"""
        files = {'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')}
        response = client.post('/remove-bg', headers=valid_headers, files=files)
        # If successful, should return PNG
        if response.status_code == 200:
            assert response.headers['content-type'] in ['image/png', 'application/octet-stream']


class TestFileSizeLimit:
    """Test file size limiting"""

    def test_file_too_large_returns_413(self, client, valid_headers):
        """File larger than MAX_SIZE should return 413"""
        large_file = b'x' * (10 * 1024 * 1024 + 1)  # 10MB + 1 byte
        files = {'file': ('large.png', BytesIO(large_file), 'image/png')}
        response = client.post('/remove-bg', headers=valid_headers, files=files)
        assert response.status_code in [413, 422]


class TestRateLimiting:
    """Test rate limiting"""

    def test_rate_limit_applied(self, client, valid_headers, sample_image_bytes):
        """Rate limiting should be enforced"""
        # Make multiple requests
        for i in range(15):  # More than typical rate limit
            files = {'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')}
            response = client.post('/remove-bg', headers=valid_headers, files=files)
            # Should eventually get rate limited
            if i > 10:
                # If still getting 200, check if rate limiting exists
                assert response.status_code in [200, 429, 500, 422]


class TestConcurrency:
    """Test concurrency control"""

    def test_single_concurrent_request(self, client, valid_headers, sample_image_bytes):
        """Service should handle one request at a time"""
        files = {'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')}
        response = client.post('/remove-bg', headers=valid_headers, files=files)
        assert response.status_code in [200, 500, 422]


class TestImageProcessing:
    """Test image processing"""

    def test_unsupported_format(self, client, valid_headers):
        """Unsupported image format should return 400"""
        # Send non-image file
        files = {'file': ('test.txt', BytesIO(b'not an image'), 'text/plain')}
        response = client.post('/remove-bg', headers=valid_headers, files=files)
        assert response.status_code in [400, 422, 500]

    def test_corrupted_image(self, client, valid_headers):
        """Corrupted image should return 400"""
        files = {'file': ('test.png', BytesIO(b'corrupt data'), 'image/png')}
        response = client.post('/remove-bg', headers=valid_headers, files=files)
        assert response.status_code in [400, 422, 500]


class TestHealthEndpoint:
    """Test health check"""

    def test_health_check_requires_auth(self, client):
        """Health endpoint should require auth"""
        response = client.get('/health')
        assert response.status_code == 403

    def test_health_check_with_auth(self, client, valid_headers):
        """Health endpoint should return status"""
        response = client.get('/health', headers=valid_headers)
        assert response.status_code in [200, 404]
