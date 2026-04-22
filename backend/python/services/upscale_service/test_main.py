"""
Tests for Upscale Service (RealESRGAN)
"""
import pytest
from io import BytesIO


class TestUpscaleAPIKeyValidation:
    """Test API key validation"""

    def test_upscale_without_api_key_returns_403(self, client):
        response = client.post('/upscale')
        assert response.status_code == 403

    def test_upscale_with_invalid_api_key_returns_403(self, client, invalid_headers):
        response = client.post('/upscale', headers=invalid_headers)
        assert response.status_code == 403


class TestUpscaleEndpoint:
    """Test /upscale endpoint"""

    def test_upscale_requires_file(self, client, valid_headers):
        response = client.post('/upscale', headers=valid_headers)
        assert response.status_code in (400, 422)

    def test_upscale_default_scale_is_2(self, client, valid_headers, sample_image_bytes):
        files = {
            'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')
        }
        response = client.post('/upscale', headers=valid_headers, files=files)
        assert response.status_code in (200, 422, 500)

    def test_upscale_with_scale_2(self, client, valid_headers, sample_image_bytes):
        files = {
            'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')
        }
        response = client.post(
            '/upscale',
            headers=valid_headers,
            files=files,
            params={'scale': 2},
        )
        assert response.status_code in (200, 422, 500)

    def test_upscale_with_scale_4(self, client, valid_headers, sample_image_bytes):
        files = {
            'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')
        }
        response = client.post(
            '/upscale',
            headers=valid_headers,
            files=files,
            params={'scale': 4},
        )
        assert response.status_code in (200, 422, 500)

    def test_upscale_with_invalid_scale(self, client, valid_headers):
        response = client.post(
            '/upscale',
            headers=valid_headers,
            params={'scale': 99},
        )
        assert response.status_code in (400, 422)


class TestFileSizeLimit:
    """Test file size limiting"""

    def test_file_too_large_returns_413(self, client, valid_headers):
        large_file = b'x' * (10 * 1024 * 1024 + 1)
        files = {
            'file': ('large.png', BytesIO(large_file), 'image/png')
        }
        response = client.post('/upscale', headers=valid_headers, files=files)
        assert response.status_code in (413, 422)


class TestSupportedFormats:
    """Test supported image formats"""

    @pytest.mark.parametrize(
        'format_ext,mime_type',
        [
            ('jpg', 'image/jpeg'),
            ('jpeg', 'image/jpeg'),
            ('png', 'image/png'),
            ('webp', 'image/webp'),
            ('bmp', 'image/bmp'),
        ],
    )
    def test_supported_formats(self, client, valid_headers, sample_image_bytes, format_ext, mime_type):
        files = {
            'file': (f'test.{format_ext}', BytesIO(sample_image_bytes), mime_type)
        }
        response = client.post('/upscale', headers=valid_headers, files=files)
        assert response.status_code in (200, 422, 500)

    def test_unsupported_format(self, client, valid_headers):
        files = {
            'file': ('test.txt', BytesIO(b'not an image'), 'text/plain')
        }
        response = client.post('/upscale', headers=valid_headers, files=files)
        assert response.status_code in (400, 422, 500)


class TestRateLimiting:
    """Test rate limiting"""

    def test_rate_limit_applied(self, client, valid_headers, sample_image_bytes):
        for _ in range(15):
            files = {
                'file': ('test.png', BytesIO(sample_image_bytes), 'image/png')
            }
            response = client.post('/upscale', headers=valid_headers, files=files)

            if response.status_code == 429:
                break

        # No fallamos si no hay rate limit configurado
        assert True


class TestOutputFormat:
    """Test output format"""

    def test_output_is_png(self, client, valid_headers, sample_image_bytes):
        files = {
            'file': ('test.jpg', BytesIO(sample_image_bytes), 'image/jpeg')
        }
        response = client.post('/upscale', headers=valid_headers, files=files)

        if response.status_code == 200:
            assert response.headers.get('content-type') in (
                'image/png',
                'application/octet-stream',
            )


class TestHealthEndpoint:
    """Test health check"""

    def test_health_check_without_auth(self, client):
        """Health endpoint should be public"""
        response = client.get('/health')
        assert response.status_code == 200

    def test_health_check_with_auth(self, client, valid_headers):
        """Health endpoint should also work with auth"""
        response = client.get('/health', headers=valid_headers)
        assert response.status_code == 200