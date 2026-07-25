# SEO Audit Tool

A lightweight web application that performs a basic SEO audit of any publicly accessible webpage. The application analyzes a webpage and extracts key SEO metrics including the page title, meta description, heading count, image count, word count, HTTP status, and response time.

This project was built using **Python (Flask)** for the backend and **HTML, CSS, and Vanilla JavaScript** for the frontend.

---

## Features

- Analyze any publicly accessible webpage
- Extract page title
- Extract meta description
- Count H1 headings
- Count images
- Count total words
- Display HTTP status code
- Measure server response time
- Graceful error handling for invalid URLs, connection failures, timeouts, and non-HTML content
- Responsive modern UI

---

## Tech Stack

### Backend

- Python 3
- Flask
- Requests
- BeautifulSoup4
- Validators
- Pytest

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript

### Deployment

- Render

---

## Project Structure

```
seo-audit-tool/
│
├── services/
│   ├── __init__.py
│   └── audit_service.py
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
│
├── templates/
│   └── index.html
│
├── tests/
│   └── test_audit_service.py
│
├── app.py
├── requirements.txt
├── README.md
└── .gitignore
```

---

# Setup

## 1. Clone the repository

```bash
git clone <https://github.com/sashwatkumarpathak/seo-audit-tool>
cd seo-audit-tool
```

---

## 2. Create a virtual environment

Windows

```bash
python -m venv venv
venv\Scripts\activate
```

Linux / macOS

```bash
python3 -m venv venv
source venv/bin/activate
```

---

## 3. Install dependencies

```bash
pip install -r requirements.txt
```

---

## 4. Run the application

```bash
python app.py
```

The application will start on

```
http://127.0.0.1:5000
```

---

# Running Tests

Execute the complete test suite using

```bash
python -m pytest -v
```

Current test coverage includes:

- Successful webpage audit
- Invalid URL handling
- Connection failure handling

---

# API Contract

## Endpoint

```
POST /audit
```

### Request Body

```json
{
    "url": "https://example.com"
}
```

---

## Successful Response

```json
{
    "success": true,
    "data": {
        "url": "https://example.com",
        "status_code": 200,
        "response_time_ms": 145.2,
        "title": "Example Domain",
        "meta_description": "...",
        "h1_count": 1,
        "image_count": 0,
        "word_count": 124,
        "timestamp": "2026-07-25T12:34:56"
    },
    "error": null
}
```

---

## Error Response

```json
{
    "success": false,
    "data": null,
    "error": {
        "type": "InvalidURL",
        "message": "Please enter a valid URL."
    }
}
```

All errors follow the same response contract, ensuring consistent handling on the frontend.

---

# Design Decisions

## 1. Standardized API Response Structure

Every API response follows a consistent format containing:

- success
- data
- error

This eliminates the need for the frontend to handle multiple response formats and makes future API expansion significantly easier.

---

## 2. Modular Backend Architecture

Instead of placing all logic inside a single Flask route, the application separates responsibilities into dedicated functions such as:

- URL validation
- Webpage fetching
- HTML parsing
- SEO metric extraction
- Response construction

This improves readability, simplifies testing, and makes future maintenance easier.

---

## 3. Graceful Error Handling

The application explicitly handles common failure scenarios including:

- Invalid URLs
- Connection failures
- Request timeouts
- Non-HTML responses
- Unexpected exceptions

Instead of exposing Python exceptions to the client, every error is converted into a structured JSON response with an appropriate error type and descriptive message. This provides a better user experience while maintaining a predictable API contract.

---

# Live Demo

**Live Application**

https://seo-audit-tool-aw8j.onrender.com

---

# Screenshots

You may add screenshots of:

- Home page
- Successful audit
- Error handling example

---

# Future Improvements

Potential enhancements include:

- Additional SEO metrics (Open Graph tags, canonical URLs, robots meta tags)
- Sitemap and robots.txt analysis
- Performance scoring
- Accessibility checks
- Broken link detection
- Export reports as PDF
- Batch URL auditing

---

# Author

Developed by Sashwat Kumar Pathak as part of the Digital Heroes Internship Qualification Task.