"""
validators.py
--------------
Small, dependency-free validation helpers used across the backend.
"""

import re

# Most retail barcodes are EAN-8, UPC-A (12), EAN-13 or GTIN-14 digit strings.
BARCODE_PATTERN = re.compile(r"^\d{6,14}$")


def is_valid_barcode(barcode: str) -> bool:
    """
    Validate that a barcode looks like a real EAN/UPC/GTIN code.

    Args:
        barcode: raw barcode string as received from the client.

    Returns:
        True if the barcode is a plausible numeric barcode, False otherwise.
    """
    if not barcode:
        return False
    barcode = barcode.strip()
    return bool(BARCODE_PATTERN.match(barcode))


def sanitize_barcode(barcode: str) -> str:
    """Strip whitespace and any non-digit characters from a barcode string."""
    if not barcode:
        return ""
    return re.sub(r"\D", "", barcode.strip())
