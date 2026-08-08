"""
app.py
-------
MID (Multilingual Ingredient & Nutrition Information Display) — Flask backend.

Application factory + entry point. Registers blueprints, CORS, and the
global error handlers, then starts the dev server when run directly.

Run with:
    python app.py

Or in production:
    gunicorn -w 4 -b 0.0.0.0:5000 app:app
"""

import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from routes.product_routes import product_bp
from routes.translate_routes import translate_bp
from routes.health_routes import health_bp
from utils.error_handlers import register_error_handlers

load_dotenv()


def create_app() -> Flask:
    """Application factory — builds and configures the Flask app instance."""
    app = Flask(__name__)

    # --- CORS -----------------------------------------------------------
    cors_origins = os.getenv("CORS_ORIGINS", "*")
    origins = [o.strip() for o in cors_origins.split(",")] if cors_origins != "*" else "*"
    CORS(app, resources={r"/api/*": {"origins": origins}, r"/health": {"origins": origins}})

    # --- Blueprints -------------------------------------------------------
    app.register_blueprint(product_bp)
    app.register_blueprint(translate_bp)
    app.register_blueprint(health_bp)

    # --- Error handlers -----------------------------------------------
    register_error_handlers(app)

    # --- Root route (friendly landing for the API itself) ---------------
    @app.route("/", methods=["GET"])
    def index():
        return jsonify({
            "service": "MID Backend API",
            "status": "running",
            "endpoints": {
                "health": "/health",
                "get_product": "/api/product/<barcode>",
                "translate": "/api/translate (POST)",
            },
        })

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "True").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
