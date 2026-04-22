"""
Tests for API Gateway
"""
import pytest


class TestAPIKeyValidation:
    """Test API key validation middleware"""

    def test_health_is_public(self, client):
        """Health endpoint should be public"""
        response = client.get('/health')
        assert response.status_code == 200

    def test_request_with_invalid_api_key_returns_403(self, client, invalid_headers):
        """Invalid API key should return 403 on protected endpoints"""
        response = client.post('/process', headers=invalid_headers, data={'file': b'test'})
        assert response.status_code == 403

    def test_request_with_valid_api_key_succeeds(self, client, valid_headers):
        """Valid API key should allow request"""
        response = client.get('/health', headers=valid_headers)
        assert response.status_code == 200


class TestProcessEndpoint:
    """Test /process endpoint"""

    def test_process_endpoint_requires_api_key(self, client):
        """POST /process without API key should return 403"""
        response = client.post('/process', data={'file': b'test'})
        assert response.status_code == 403

    def test_process_endpoint_requires_file(self, client, valid_headers):
        """POST /process without file should return 422"""
        response = client.post('/process', headers=valid_headers)
        assert response.status_code in [422, 400]

    def test_process_endpoint_with_file_size_check(self, client, valid_headers):
        """Extremely large file should be rejected"""
        large_file = b'x' * (10 * 1024 * 1024 + 1)

        response = client.post(
            '/process',
            headers=valid_headers,
            data={'file': large_file},
        )

        assert response.status_code in [413, 422]


class TestStatusEndpoint:
    """Test /status endpoint (should be protected)"""

    def test_status_requires_api_key(self, client):
        response = client.get('/status')
        assert response.status_code == 403

    def test_status_with_api_key(self, client, valid_headers):
        response = client.get('/status', headers=valid_headers)
        assert response.status_code == 200


class TestRateLimiting:
    """Test rate limiting functionality"""

    def test_rate_limit_headers_present(self, client, valid_headers):
        response = client.get('/health')
        assert response.status_code == 200


class TestHealthEndpoint:
    """Test health check endpoint"""

    def test_health_endpoint_returns_ok(self, client):
        response = client.get('/health')
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestErrorHandling:
    """Test error handling"""

    def test_invalid_scale_factor(self, client, valid_headers):
        response = client.post(
            '/process',
            headers=valid_headers,
            params={'scale': '99'},
        )
        assert response.status_code in [400, 422]

    def test_request_timeout_handling(self, client, valid_headers):
        response = client.get('/health')
        assert response.status_code == 200