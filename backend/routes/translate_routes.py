"""
translate_routes.py
---------------------
POST /api/translate

A standalone translation endpoint, useful for translating ad-hoc text
(e.g. from the frontend, or for testing) without going through the full
product lookup flow.
"""

from flask import Blueprint, jsonify, request

from services.translator_service import translate_text
from utils.error_handlers import AppError

translate_bp = Blueprint("translate", __name__)


@translate_bp.route("/api/translate", methods=["POST"])
def translate():
    """Translate a single piece of English text to Arabic."""
    body = request.get_json(silent=True) or {}
    text = (body.get("text") or "").strip()

    if not text:
        raise AppError("Please provide non-empty 'text' to translate.", status_code=400)

    result = translate_text(text)

    return jsonify({
        "success": True,
        "original": text,
        "translated": result["text"],
        "source": result["source"],
    }), 200
