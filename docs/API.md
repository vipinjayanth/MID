# MID API Reference

Base URL (local development): `http://localhost:5000`

All responses are JSON. Successful responses include `"success": true`;
error responses include `"success": false` and a human-readable `"error"` message.

---

## `GET /health`

Liveness check for the backend.

**Response `200`**
```json
{ "success": true, "status": "ok", "service": "MID backend" }
```

---

## `GET /api/product/<barcode>`

Fetch full product details in English and Arabic for a given barcode.

### Path parameters
| Name    | Type   | Description                          |
|---------|--------|---------------------------------------|
| barcode | string | 6–14 digit EAN/UPC/GTIN barcode       |

### Success response `200`
```json
{
  "success": true,
  "translation_source": "api",
  "english": {
    "barcode": "3017620422003",
    "image": "https://images.openfoodfacts.org/.../front.jpg",
    "product_name": "Nutella",
    "brand": "Ferrero",
    "category": "Spreads",
    "country_of_origin": "France",
    "quantity": "400 g",
    "ingredients": "Sugar, palm oil, hazelnuts...",
    "allergens": "Milk, Nuts, Soybeans",
    "storage_instructions": "Not specified by manufacturer",
    "manufacturing_date": null,
    "expiry_date": null,
    "nutrition_facts": [
      { "label": "Energy", "value": 539, "unit": "kcal" },
      { "label": "Protein", "value": 6.3, "unit": "g" }
    ]
  },
  "arabic": {
    "barcode": "3017620422003",
    "image": "https://images.openfoodfacts.org/.../front.jpg",
    "product_name": "نوتيلا",
    "brand": "فيريرو",
    "category": "منتجات للدهن",
    "country_of_origin": "فرنسا",
    "quantity": "400 g",
    "ingredients": "سكر، زيت النخيل، بندق...",
    "allergens": "حليب، مكسرات، فول الصويا",
    "storage_instructions": "غير محدد من الشركة المصنعة",
    "manufacturing_date": null,
    "expiry_date": null,
    "nutrition_facts": [
      { "label": "الطاقة", "value": 539, "unit": "kcal" },
      { "label": "البروتين", "value": 6.3, "unit": "g" }
    ]
  }
}
```

`translation_source` is one of:
- `"api"` — translated live by the Arabic Translator Service
- `"offline_glossary"` — the translator service was unreachable, so MID's bundled offline glossary was used instead
- `"mixed"` — some fields came from the API, others from the offline glossary
- `"none"` — no textual fields required translation

### Error responses
| Status | Body                                                                 | Cause                          |
|--------|-----------------------------------------------------------------------|---------------------------------|
| 400    | `{"success": false, "error": "The barcode you entered doesn't look valid..."}` | Invalid barcode format |
| 404    | `{"success": false, "error": "We couldn't find this product..."}`     | Not present in Open Food Facts   |
| 502    | `{"success": false, "error": "The product database is currently unavailable..."}` | Upstream error |
| 503    | `{"success": false, "error": "A network error occurred..."}`          | Connectivity issue               |
| 504    | `{"success": false, "error": "The product database took too long..."}` | Upstream timeout               |

---

## `POST /api/translate`

Translate an arbitrary piece of English text to Arabic (utility endpoint).

### Request body
```json
{ "text": "Store in a cool, dry place" }
```

### Success response `200`
```json
{
  "success": true,
  "original": "Store in a cool, dry place",
  "translated": "يُحفظ في مكان بارد وجاف",
  "source": "api"
}
```

### Error response `400`
```json
{ "success": false, "error": "Please provide non-empty 'text' to translate." }
```
