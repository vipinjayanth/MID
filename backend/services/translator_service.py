"""
translator_service.py
-----------------------
Wraps the external "Arabic Ingredient Translator"
(https://arabic-translator-sage.vercel.app/) and exposes a single
`translate_fields()` function to the rest of the backend.

IMPORTANT NOTE ON THE EXTERNAL SERVICE
---------------------------------------
The service linked in the project spec is a *password protected* internal
team tool (it shows a "team access only" login screen), not a fully open
public API. To keep MID usable out-of-the-box for anyone who clones the
repo without those credentials, this module:

  1. First tries the real translator API using whatever credentials are
     configured in the environment (TRANSLATOR_API_KEY / TRANSLATOR_TEAM_PASSWORD).
  2. If that call fails for any reason (auth wall, timeout, network error,
     unexpected response shape), it automatically falls back to a bundled
     offline glossary of common food-label / nutrition terms so the app
     still returns a usable Arabic translation instead of a hard failure.

Only *textual* product fields are ever sent for translation. Barcodes,
numbers, dates and units are filtered out before this module is even
called (see models/product_model.get_translatable_fields).
"""

import os
import re
import requests

TRANSLATOR_API_BASE_URL = os.getenv(
    "TRANSLATOR_API_BASE_URL", "https://arabic-translator-sage.vercel.app"
)
TRANSLATOR_API_KEY = os.getenv("TRANSLATOR_API_KEY", "")
TRANSLATOR_TEAM_PASSWORD = os.getenv("TRANSLATOR_TEAM_PASSWORD", "")
REQUEST_TIMEOUT = float(os.getenv("TRANSLATOR_REQUEST_TIMEOUT", "10"))

# ----------------------------------------------------------------------------
# Offline glossary fallback
# A curated set of common food, ingredient, allergen and label terms.
# This is intentionally simple (word/phrase substitution) — it exists purely
# as a safety net so the product still works if the external service is
# unreachable, not as a replacement for a real translation engine.
# ----------------------------------------------------------------------------
GLOSSARY = {
    "water": "ماء",
    "sugar": "سكر",
    "salt": "ملح",
    "milk": "حليب",
    "wheat": "قمح",
    "wheat flour": "دقيق قمح",
    "flour": "دقيق",
    "corn": "ذرة",
    "corn starch": "نشا الذرة",
    "soy": "صويا",
    "soybean oil": "زيت فول الصويا",
    "soy lecithin": "ليسيثين الصويا",
    "palm oil": "زيت النخيل",
    "vegetable oil": "زيت نباتي",
    "sunflower oil": "زيت عباد الشمس",
    "olive oil": "زيت زيتون",
    "cocoa": "كاكاو",
    "cocoa butter": "زبدة الكاكاو",
    "cocoa powder": "مسحوق الكاكاو",
    "chocolate": "شوكولاتة",
    "egg": "بيض",
    "eggs": "بيض",
    "yeast": "خميرة",
    "baking powder": "بيكنج بودر",
    "baking soda": "بيكربونات الصوديوم",
    "vanilla": "فانيليا",
    "vanilla extract": "خلاصة الفانيليا",
    "natural flavor": "نكهة طبيعية",
    "natural flavors": "نكهات طبيعية",
    "artificial flavor": "نكهة صناعية",
    "citric acid": "حمض الستريك",
    "ascorbic acid": "حمض الأسكوربيك",
    "lactic acid": "حمض اللاكتيك",
    "preservative": "مادة حافظة",
    "preservatives": "مواد حافظة",
    "stabilizer": "مثبت",
    "stabilizers": "مثبتات",
    "emulsifier": "مستحلب",
    "emulsifiers": "مستحلبات",
    "antioxidant": "مضاد أكسدة",
    "gluten": "غلوتين",
    "peanuts": "فول سوداني",
    "peanut": "فول سوداني",
    "tree nuts": "مكسرات",
    "nuts": "مكسرات",
    "almonds": "لوز",
    "hazelnuts": "بندق",
    "walnuts": "جوز",
    "cashews": "كاجو",
    "sesame": "سمسم",
    "mustard": "خردل",
    "celery": "كرفس",
    "fish": "سمك",
    "shellfish": "محار",
    "crustaceans": "قشريات",
    "sulphites": "كبريتات",
    "sulfites": "كبريتات",
    "lupin": "ترمس",
    "none declared": "لا يوجد",
    "not specified": "غير محدد",
    "not specified by manufacturer": "غير محدد من الشركة المصنعة",
    "ingredient list not available": "قائمة المكونات غير متوفرة",
    "unknown product": "منتج غير معروف",
    "france": "فرنسا",
    "united states": "الولايات المتحدة",
    "egypt": "مصر",
    "saudi arabia": "المملكة العربية السعودية",
    "united arab emirates": "الإمارات العربية المتحدة",
    "germany": "ألمانيا",
    "spain": "إسبانيا",
    "italy": "إيطاليا",
    "turkey": "تركيا",
    "china": "الصين",
    "india": "الهند",
    "beverages": "مشروبات",
    "snacks": "وجبات خفيفة",
    "dairy": "ألبان",
    "dairies": "ألبان",
    "cereals": "حبوب",
    "cereals and potatoes": "حبوب وبطاطس",
    "meats": "لحوم",
    "plant-based foods": "أطعمة نباتية",
    "plant-based foods and beverages": "أطعمة ومشروبات نباتية",
    "sweetened beverages": "مشروبات محلاة",
    "store in a cool dry place": "يُحفظ في مكان بارد وجاف",
    "keep refrigerated": "يُحفظ في الثلاجة",
    "keep frozen": "يُحفظ مجمداً",
    "store in a cool, dry place": "يُحفظ في مكان بارد وجاف",
    "once opened consume within 3 days": "بعد الفتح يُستهلك خلال 3 أيام",
}


def _glossary_lookup(term: str) -> str:
    """Case-insensitive glossary lookup for a single word/phrase."""
    return GLOSSARY.get(term.strip().lower())


def _offline_translate_phrase(text: str) -> str:
    """
    Best-effort offline translation for a comma separated phrase list
    (e.g. an ingredients string). Falls back to leaving unmatched terms
    in English so the user still sees *something* meaningful rather than
    a translation error.
    """
    if not text:
        return text

    segments = [seg.strip() for seg in re.split(r",|\n", text) if seg.strip()]
    if not segments:
        return text

    translated_segments = []
    for segment in segments:
        match = _glossary_lookup(segment)
        if match:
            translated_segments.append(match)
            continue
        # Try translating word by word as a last resort.
        words = segment.split(" ")
        translated_words = [_glossary_lookup(w) or w for w in words]
        translated_segments.append(" ".join(translated_words))

    return "، ".join(translated_segments)


def _call_external_translator(text: str) -> str:
    """
    Attempt to call the real Arabic Ingredient Translator API.
    Returns the translated string, or raises an exception on any failure
    (caller is expected to catch and fall back to the offline glossary).
    """
    endpoint = f"{TRANSLATOR_API_BASE_URL.rstrip('/')}/api/translate"
    headers = {"Content-Type": "application/json"}

    if TRANSLATOR_API_KEY:
        headers["Authorization"] = f"Bearer {TRANSLATOR_API_KEY}"

    payload = {"text": text, "source": "en", "target": "ar"}
    if TRANSLATOR_TEAM_PASSWORD:
        payload["password"] = TRANSLATOR_TEAM_PASSWORD

    response = requests.post(endpoint, json=payload, headers=headers, timeout=REQUEST_TIMEOUT)
    response.raise_for_status()
    data = response.json()

    # Be liberal about the expected response shape.
    translated = (
        data.get("translation")
        or data.get("translated_text")
        or data.get("result")
        or data.get("arabic")
    )
    if not translated:
        raise ValueError("Unexpected translator response shape")
    return translated


def translate_text(text: str) -> dict:
    """
    Translate a single piece of English text to Arabic.

    Returns:
        {"text": <arabic string>, "source": "api" | "offline_glossary"}
    """
    if not text:
        return {"text": "", "source": "none"}

    try:
        translated = _call_external_translator(text)
        return {"text": translated, "source": "api"}
    except Exception:
        # Any failure (auth wall, timeout, network, bad shape) -> fallback.
        return {"text": _offline_translate_phrase(text), "source": "offline_glossary"}


def translate_fields(fields: dict) -> dict:
    """
    Translate a dict of English field values to Arabic.

    Args:
        fields: dict like {"product_name": "...", "ingredients": "...", ...}
                Values may be None, in which case they pass through unchanged.

    Returns:
        dict: {
          "translated": {same keys, Arabic values},
          "translation_source": "api" | "offline_glossary" | "mixed"
        }
    """
    translated = {}
    sources = set()

    for key, value in fields.items():
        if not value:
            translated[key] = value
            continue
        result = translate_text(value)
        translated[key] = result["text"]
        sources.add(result["source"])

    if len(sources) == 1:
        translation_source = next(iter(sources)) if sources else "none"
    elif sources:
        translation_source = "mixed"
    else:
        translation_source = "none"

    return {"translated": translated, "translation_source": translation_source}
