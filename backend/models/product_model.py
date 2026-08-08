"""
product_model.py
------------------
Defines the Product data model and the logic that converts a raw,
messy Open Food Facts API payload into a clean, predictable structure
that the rest of the backend (and the frontend) can rely on.
"""

from utils.nutrient_mapper import extract_nutrition_facts


def _first_non_empty(*values):
    """Return the first truthy/non-empty value from the given arguments."""
    for value in values:
        if value:
            return value
    return None


def _clean_list_field(raw: str) -> str:
    """Turn a comma separated OFF tag string into a clean, human readable string."""
    if not raw:
        return None
    parts = [p.strip() for p in raw.split(",") if p.strip()]
    # OFF tags are sometimes prefixed with a language code, e.g. "en:milk"
    cleaned = [p.split(":", 1)[-1].replace("-", " ").strip() for p in parts]
    cleaned = [c[0].upper() + c[1:] if c else c for c in cleaned]
    return ", ".join(dict.fromkeys(cleaned))  # de-duplicate, preserve order


def _extract_countries(product: dict) -> str:
    return _first_non_empty(
        product.get("countries"),
        _clean_list_field(product.get("countries_tags", "") if isinstance(product.get("countries_tags"), str) else ",".join(product.get("countries_tags", []) or [])),
        product.get("origins"),
    )


def _extract_storage_instructions(product: dict) -> str:
    """
    Open Food Facts does not have one single canonical field for storage
    instructions across all products, so we check several known
    possibilities before giving up gracefully.
    """
    return _first_non_empty(
        product.get("conservation_conditions"),
        product.get("storage_instructions"),
        product.get("producer_product_id"),  # rarely relevant, kept as last resort
        None,
    )


def _extract_allergens(product: dict) -> str:
    return _first_non_empty(
        product.get("allergens"),
        _clean_list_field(",".join(product.get("allergens_tags", []) or [])),
        "None declared",
    )


def build_product_payload(barcode: str, off_product: dict) -> dict:
    """
    Build the normalized product dictionary returned by our API.

    Args:
        barcode: the barcode that was requested (kept exactly as entered).
        off_product: the "product" object from the Open Food Facts response.

    Returns:
        A dict matching the schema the frontend expects.
    """
    nutriments = off_product.get("nutriments", {})

    payload = {
        "barcode": barcode,
        "image": _first_non_empty(
            off_product.get("image_front_url"),
            off_product.get("image_url"),
            off_product.get("image_small_url"),
        ),
        "product_name": _first_non_empty(
            off_product.get("product_name"),
            off_product.get("product_name_en"),
            off_product.get("generic_name"),
            "Unknown product",
        ),
        "brand": _first_non_empty(off_product.get("brands"), "Not specified"),
        "category": _first_non_empty(
            off_product.get("categories"),
            "Not specified",
        ),
        "country_of_origin": _first_non_empty(_extract_countries(off_product), "Not specified"),
        "quantity": _first_non_empty(off_product.get("quantity"), "Not specified"),
        "ingredients": _first_non_empty(
            off_product.get("ingredients_text_en"),
            off_product.get("ingredients_text"),
            "Ingredient list not available",
        ),
        "allergens": _extract_allergens(off_product),
        "storage_instructions": _first_non_empty(
            _extract_storage_instructions(off_product),
            "Not specified by manufacturer",
        ),
        "manufacturing_date": _first_non_empty(
            off_product.get("manufacturing_date"),
            off_product.get("production_date"),
            None,
        ),
        "expiry_date": _first_non_empty(
            off_product.get("expiration_date"),
            None,
        ),
        "nutrition_facts": extract_nutrition_facts(nutriments),
    }
    return payload


def get_translatable_fields(product_payload: dict) -> dict:
    """
    Extract only the textual fields of a product payload that should be
    sent to the translation service. Barcodes, dates, and numeric/unit
    values are intentionally excluded.
    """
    return {
        "product_name": product_payload.get("product_name"),
        "brand": product_payload.get("brand"),
        "category": product_payload.get("category"),
        "country_of_origin": product_payload.get("country_of_origin"),
        "quantity": product_payload.get("quantity"),
        "ingredients": product_payload.get("ingredients"),
        "allergens": product_payload.get("allergens"),
        "storage_instructions": product_payload.get("storage_instructions"),
    }
