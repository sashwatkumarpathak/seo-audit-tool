import requests
from unittest.mock import Mock, patch

from services.audit_service import audit_webpage


# -------------------------
# Test 1: Happy Path
# -------------------------
@patch("services.audit_service.fetch_webpage")
def test_audit_webpage_success(mock_fetch):
    html = """
    <html>
        <head>
            <title>Test Page</title>
            <meta name="description" content="SEO description">
        </head>
        <body>
            <h1>Hello World</h1>
            <img src="image.png">
            <p>This is a sample webpage used for testing.</p>
        </body>
    </html>
    """

    response = Mock()
    response.status_code = 200
    response.text = html
    response.headers = {"Content-Type": "text/html"}

    mock_fetch.return_value = (response, 125.0)

    result = audit_webpage("https://example.com")

    assert result["success"] is True
    assert result["data"]["title"] == "Test Page"
    assert result["data"]["meta_description"] == "SEO description"
    assert result["data"]["h1_count"] == 1
    assert result["data"]["image_count"] == 1
    assert result["data"]["status_code"] == 200


# -------------------------
# Test 2: Invalid URL
# -------------------------
def test_audit_webpage_invalid_url():
    result = audit_webpage("hello")

    assert result["success"] is False
    assert result["error"]["type"] == "InvalidURL"
    assert result["error"]["message"] == "Please enter a valid URL."


# -------------------------
# Test 3: Network Failure
# -------------------------
@patch("services.audit_service.fetch_webpage")
def test_audit_webpage_request_exception(mock_fetch):
    mock_fetch.side_effect = requests.exceptions.ConnectionError

    result = audit_webpage("https://example.com")

    assert result["success"] is False
    assert result["error"]["type"] == "ConnectionError"
    assert result["error"]["message"] == "Unable to connect to the website."