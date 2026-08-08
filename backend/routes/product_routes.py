"""
product_routes.py
-------------------
GET /api/product/<barcode>

Fetches product data from Open Food Facts, normalizes it, translates the
textual fields to Arabic, and returns both the English and Arabic
representations in a single response so the frontend can render both
sections without an extra round trip.
"""

from flask import Blueprint, jsonify

from services.openfoodfacts_service import fetch_product_by_barcode
from services.translator_service import translate_fields
from models.product_model import build_product_payload, get_translatable_fields
from utils.validators import is_valid_barcode, sanitize_barcode
from utils.error_handlers import InvalidBarcodeError
from utils.nutrient_mapper import build_arabic_nutrition_facts

product_bp = Blueprint("product", __name__)


@product_bp.route("/api/product/<barcode>", methods=["GET"])
def get_product(barcode):
    """Return full English + Arabic product details for a given barcode."""
    clean_barcode = sanitize_barcode(barcode)

    if not is_valid_barcode(clean_barcode):
        raise InvalidBarcodeError()

    # 1. Fetch raw product data from Open Food Facts.
    off_product = fetch_product_by_barcode(clean_barcode)

    # 2. Normalize into our clean schema.
    english_payload = build_product_payload(clean_barcode, off_product)

    # 3. Translate only the textual fields to Arabic.
    translatable = get_translatable_fields(english_payload)
    translation_result = translate_fields(translatable)
    translated_values = translation_result["translated"]

    arabic_payload = {
        "barcode": english_payload["barcode"],  # never translated
        "image": english_payload["image"],  # not text
        "product_name": translated_values.get("product_name"),
        "brand": translated_values.get("brand"),
        "category": translated_values.get("category"),
        "country_of_origin": translated_values.get("country_of_origin"),
        "quantity": english_payload["quantity"],  # quantity often has units/numbers, keep numeric parts intact
        "ingredients": translated_values.get("ingredients"),
        "allergens": translated_values.get("allergens"),
        "storage_instructions": translated_values.get("storage_instructions"),
        "manufacturing_date": english_payload["manufacturing_date"],  # dates never translated
        "expiry_date": english_payload["expiry_date"],  # dates never translated
        "nutrition_facts": build_arabic_nutrition_facts(english_payload["nutrition_facts"]),
    }

    return jsonify({
        "success": True,
        "translation_source": translation_result["translation_source"],
        "english": english_payload,
        "arabic": arabic_payload,
    }), 200
