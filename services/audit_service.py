import time
from datetime import datetime

import requests
import validators
from bs4 import BeautifulSoup

REQUEST_TIMEOUT = 10

DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/138.0 Safari/537.36"
    )
}

# Following the Single Responsibility Principle (SRP) for better code clarity, understanding and easier to add or remove features in future.

# Validate URL
def validate_url(url: str) -> bool:
    """
    Validates whether the provided URL is properly formatted.

    Args:
        url (str): URL entered by the user.

    Returns:
        bool: True if valid, otherwise False.
    """

    return validators.url(url) is True

# Fetch webpage and measure response time
def fetch_webpage(url: str) -> tuple[requests.Response, float]:
    """
    Fetches the webpage and measures the response time.

    Args:
        url (str): Website URL.

    Returns:
        tuple:
            requests.Response
            response_time_ms
    """

    start_time = time.perf_counter()

    response = requests.get(
        url,
        headers=DEFAULT_HEADERS,
        timeout=REQUEST_TIMEOUT,
    )

    end_time = time.perf_counter()

    response_time_ms = round((end_time - start_time) * 1000, 2)

    return response, response_time_ms

# Parse HTML
def parse_html(html: str) -> BeautifulSoup:
    """
    Converts raw HTML into a BeautifulSoup object.

    Args:
        html (str): HTML source code.

    Returns:
        BeautifulSoup
    """

    return BeautifulSoup(html, "html.parser")

# Extract title
def extract_title(soup: BeautifulSoup) -> str:
    """
    Extracts the page title.

    Args:
        soup (BeautifulSoup): Parsed HTML.

    Returns:
        str: Page title or an empty string if unavailable.
    """

    if soup.title and soup.title.string:
        return soup.title.string.strip()

    return ""

# Extract meta description
def extract_meta_description(soup: BeautifulSoup) -> str:
    """
    Extracts the meta description.

    Returns:
        str: Meta description or empty string.
    """

    meta = soup.find("meta", attrs={"name": "description"})

    if meta and meta.get("content"):
        return meta["content"].strip()

    return ""

# Count H1 tags
def count_h1_tags(soup: BeautifulSoup) -> int:
    """
    Counts all H1 tags.

    Returns:
        int
    """

    return len(soup.find_all("h1"))

# Count images
def count_images(soup: BeautifulSoup) -> int:
    """
    Counts all image tags.

    Returns:
        int
    """

    return len(soup.find_all("img"))

# Count words
def count_words(soup: BeautifulSoup) -> int:
    """
    Estimates the number of visible words on the page.

    Returns:
        int
    """

    text = soup.get_text(separator=" ", strip=True)
    words = text.split()
    return len(words)

# Build response dictionary
def build_audit_report(
        url: str,
        response: requests.Response,
        response_time_ms: float,
        title: str,
        meta_description: str,
        h1_count: int,
        image_count: int,
        word_count: int,
) -> dict:
    """
    Builds the final audit report.

    Returns:
        dict
    """

    return {
        "success": True,
        "data": {
            "url": url,
            "status_code": response.status_code,
            "response_time_ms": response_time_ms,
            "title": title,
            "meta_description": meta_description,
            "h1_count": h1_count,
            "image_count": image_count,
            "word_count": word_count,
            "timestamp": datetime.now().isoformat(timespec="seconds"),
        },
        "error": None,
    }

# Build error response
def build_error_response(error_type: str, message: str) -> dict:
    """
    Builds a standardized error response.

    Args:
        error_type (str): Type of error encountered.
        message (str): Human-readable error message.

    Returns:
        dict: Error response matching the API contract.
    """

    return {
        "success": False,
        "data": None,
        "error": {
            "type": error_type,
            "message": message,
        },
    }

# Return results
def audit_webpage(url: str) -> dict:
    """
    Performs a complete SEO audit for a webpage.

    Args:
        url (str): Website URL.

    Returns:
        dict: Audit report or error response.
    """

    if not validate_url(url):
        return build_error_response(
            "InvalidURL",
            "Please enter a valid URL."
        )

    try:
        response, response_time_ms = fetch_webpage(url)

        # response.raise_for_status() - not including in code as of now since the work asked for http status and it would just convert the 404 and other http errors to the exception handler

        content_type = response.headers.get("Content-Type", "").lower()

        if "text/html" not in content_type:
            return build_error_response(
                "InvalidContent",
                "The provided URL does not return an HTML page.",
            )

        soup = parse_html(response.text)

        title = extract_title(soup)
        meta_description = extract_meta_description(soup)
        h1_count = count_h1_tags(soup)
        image_count = count_images(soup)
        word_count = count_words(soup)

        return build_audit_report(
            url=url,
            response=response,
            response_time_ms=response_time_ms,
            title=title,
            meta_description=meta_description,
            h1_count=h1_count,
            image_count=image_count,
            word_count=word_count,
        )

    except requests.exceptions.Timeout:
        return build_error_response(
            "Timeout",
            "The request timed out.",
        )

    except requests.exceptions.ConnectionError:
        return build_error_response(
            "ConnectionError",
            "Unable to connect to the website.",
        )

    except requests.exceptions.RequestException as e:
        return build_error_response(
            "RequestException",
            f"Request failed: {e}",
        )

    except Exception:
        # Catch any unexpected error so the API always
        # returns the agreed response contract.
        return build_error_response(
            "UnexpectedError",
            "An unexpected error occurred.",
        )