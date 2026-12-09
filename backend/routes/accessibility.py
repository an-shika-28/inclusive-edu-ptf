
from flask import Blueprint, request, jsonify, current_app

from auth import login_required
from services.gemini_service import process_text

accessibility_bp = Blueprint(
    "accessibility",
    __name__,
    url_prefix="/api/accessibility"
)

MAX_CHARS = 12000


@accessibility_bp.post("/simplify")
@accessibility_bp.post("/summarize")
@accessibility_bp.post("/concepts")
@login_required
def learning_support():

    data = request.get_json(silent=True) or {}

    text = data.get("text", "")

    if not isinstance(text, str):
        return jsonify({"error": "Invalid text."}), 400

    text = text.strip()

    if not text:
        return jsonify({
            "error": "Please provide some study material."
        }), 400

    if len(text) > MAX_CHARS:
        return jsonify({
            "error": "Please select a shorter section of text."
        }), 400

    mode = request.path.rsplit("/", 1)[-1]

    try:
        result = process_text(text, mode)

        response_keys = {
            "simplify": "simplifiedText",
            "summarize": "summary",
            "concepts": "keyConcepts"
        }

        return jsonify({
            response_keys[mode]: result,
            "mode": mode
        })

    except Exception:
        current_app.logger.exception(
            "Learning support generation failed"
        )

        return jsonify({
            "error": (
                "AI processing failed. Check the backend "
                "configuration, model availability or API quota."
            )
        }), 502
