"""
error_handlers.py
------------------
Custom exceptions and Flask error-handler registration so every route
returns a consistent, friendly JSON error payload instead of raw tracebacks.
"""

from flask import jsonify


class AppError(Exception):
    """Base class for predictable, user-facing application errors."""

    status_code = 500
    message = "Something went wrong. Please try again."

    def __init__(self, message: str = None, status_code: int = None, payload: dict = None):
        super().__init__(message or self.message)
        if message:
            self.message = message
        if status_code:
            self.status_code = status_code
        self.payload = payload or {}

    def to_dict(self):
        body = dict(self.payload)
        body["success"] = False
        body["error"] = self.message
        return body


class InvalidBarcodeError(AppError):
    status_code = 400
    message = "The barcode you entered doesn't look valid. Please check and try again."


class ProductNotFoundError(AppError):
    status_code = 404
    message = "We couldn't find this product in the database. It may not be listed yet."


class UpstreamTimeoutError(AppError):
    status_code = 504
    message = "The product database took too long to respond. Please try again."


class UpstreamUnavailableError(AppError):
    status_code = 502
    message = "The product database is currently unavailable. Please try again later."


class TranslatorUnavailableError(AppError):
    status_code = 502
    message = "The translation service is currently unavailable. Showing English data only."


class NetworkError(AppError):
    status_code = 503
    message = "A network error occurred while contacting an external service."


def register_error_handlers(app):
    """Attach global error handlers to the Flask app instance."""

    @app.errorhandler(AppError)
    def handle_app_error(err: AppError):
        response = jsonify(err.to_dict())
        response.status_code = err.status_code
        return response

    @app.errorhandler(404)
    def handle_404(_err):
        return jsonify({
            "success": False,
            "error": "The requested endpoint does not exist."
        }), 404

    @app.errorhandler(405)
    def handle_405(_err):
        return jsonify({
            "success": False,
            "error": "This HTTP method is not allowed on this endpoint."
        }), 405

    @app.errorhandler(500)
    def handle_500(_err):
        return jsonify({
            "success": False,
            "error": "An unexpected server error occurred. Please try again later."
        }), 500
