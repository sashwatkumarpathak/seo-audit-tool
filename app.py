from flask import Flask, jsonify, render_template, request

from services.audit_service import audit_webpage

app = Flask(__name__)


@app.route("/")
def home():
    """Render the homepage."""
    return render_template("index.html")


@app.route("/audit", methods=["POST"])
def audit():
    """Audit the submitted webpage URL."""

    data = request.get_json(silent=True)

    if not data or "url" not in data:
        return (
            jsonify(
                {
                    "success": False,
                    "data": None,
                    "error": {
                        "type": "BadRequest",
                        "message": "URL is required.",
                    },
                }
            ),
            400,
        )

    result = audit_webpage(data["url"])

    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True)