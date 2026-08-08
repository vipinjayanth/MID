"""
health_routes.py
------------------
GET /health

Simple liveness/readiness probe used by deployment platforms, uptime
monitors, and the frontend to check if the backend is reachable.
"""

from flask import Blueprint, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "success": True,
        "status": "ok",
        "service": "MID backend",
    }), 200
