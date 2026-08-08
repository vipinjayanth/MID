
"""
Thin service layer around the Open Food Facts public API.

Keeps all HTTP concerns (timeouts, error translation, base URL)
in one place.
"""

import os
import requests

from utils.error_handlers import (
    ProductNotFoundError,
    UpstreamTimeoutError,
    UpstreamUnavailableError,
    NetworkError,
)


OFF_API_BASE_URL = os.getenv(
    "OFF_API_BASE_URL",
    "https://world.openfoodfacts.org/api/v0/product",
)

REQUEST_TIMEOUT = float(os.getenv("OFF_REQUEST_TIMEOUT", "10"))


def fetch_product_by_barcode(barcode: str) -> dict:
    """
    Fetch raw product data for a given barcode from Open Food Facts.

    Args:
        barcode: sanitized numeric barcode string.

    Raises:
        ProductNotFoundError: if OFF returns status 0 / no product.
        UpstreamTimeoutError: if the request times out.
        UpstreamUnavailableError: for HTTP-level failures.
        NetworkError: for lower-level connectivity issues.

    Returns:
        The "product" dict portion of the OFF response.
    """

    url = f"{OFF_API_BASE_URL}/{barcode}.json"

    # Open Food Facts expects clients to identify themselves.
    headers = {
        "User-Agent": "MID-Backend/1.0 (contact@example.com)"
    }

    try:
        response = requests.get(
            url,
            headers=headers,
            timeout=REQUEST_TIMEOUT,
        )

    except requests.exceptions.Timeout as exc:
        raise UpstreamTimeoutError() from exc

    except requests.exceptions.ConnectionError as exc:
        raise NetworkError(
            "Unable to reach the product database. "
            "Check your internet connection."
        ) from exc

    except requests.exceptions.RequestException as exc:
        raise UpstreamUnavailableError() from exc

    if response.status_code != 200:
        raise UpstreamUnavailableError(
            f"The product database responded with an unexpected "
            f"status ({response.status_code})."
        )

    try:
        data = response.json()

    except ValueError as exc:
        raise UpstreamUnavailableError(
            "The product database returned an invalid response."
        ) from exc

    # Open Food Facts uses status == 1 for a found product,
    # and status == 0 when the product is not found.
    if data.get("status") != 1 or not data.get("product"):
        raise ProductNotFoundError()

    return data["product"]
