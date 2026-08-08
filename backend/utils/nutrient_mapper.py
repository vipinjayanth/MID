"""
nutrient_mapper.py
--------------------
Normalizes the raw, inconsistent "nutriments" object returned by
Open Food Facts into a clean, ordered list of nutrition facts that the
frontend can render directly into a table.

Open Food Facts stores nutrients per 100g/100ml using keys such as
"energy-kcal_100g", "proteins_100g", "saturated-fat_100g", etc.
Not every product provides every nutrient, so missing values are
simply omitted from the final list.
"""

# Ordered list of (label, off_key, unit, fallback_units)
# off_key is the suffix used before "_100g" in the OFF nutriments dict.
NUTRIENT_DEFINITIONS = [
    ("Energy", "energy-kcal", "kcal"),
    ("Protein", "proteins", "g"),
    ("Total Fat", "fat", "g"),
    ("Saturated Fat", "saturated-fat", "g"),
    ("Trans Fat", "trans-fat", "g"),
    ("Cholesterol", "cholesterol", "mg"),
    ("Carbohydrates", "carbohydrates", "g"),
    ("Sugars", "sugars", "g"),
    ("Added Sugar", "added-sugars", "g"),
    ("Dietary Fiber", "fiber", "g"),
    ("Sodium", "sodium", "mg"),
    ("Calcium", "calcium", "mg"),
    ("Iron", "iron", "mg"),
    ("Vitamin A", "vitamin-a", "µg"),
    ("Vitamin C", "vitamin-c", "mg"),
    ("Vitamin D", "vitamin-d", "µg"),
    ("Potassium", "potassium", "mg"),
]

# Keys already covered above (used to detect "additional nutrients").
_COVERED_KEYS = {key for _, key, _ in NUTRIENT_DEFINITIONS}

# A few known extra nutrients OFF sometimes provides, shown under
# "Any additional nutrients available" if present.
EXTRA_NUTRIENT_CANDIDATES = [
    ("Monounsaturated Fat", "monounsaturated-fat", "g"),
    ("Polyunsaturated Fat", "polyunsaturated-fat", "g"),
    ("Omega 3", "omega-3-fat", "g"),
    ("Omega 6", "omega-6-fat", "g"),
    ("Magnesium", "magnesium", "mg"),
    ("Zinc", "zinc", "mg"),
    ("Phosphorus", "phosphorus", "mg"),
    ("Vitamin B12", "vitamin-b12", "µg"),
    ("Vitamin E", "vitamin-e", "mg"),
    ("Salt", "salt", "g"),
    ("Alcohol", "alcohol", "% vol"),
]


def _round_value(value):
    """Round a numeric nutrient value to a friendly number of decimals."""
    try:
        value = float(value)
    except (TypeError, ValueError):
        return None
    if value == int(value):
        return int(value)
    return round(value, 2)


def extract_nutrition_facts(nutriments: dict) -> list:
    """
    Build an ordered list of nutrition facts ready for display.

    Args:
        nutriments: the raw "nutriments" dict from an OFF product payload.

    Returns:
        List of dicts: [{"label": "Energy", "value": 250, "unit": "kcal"}, ...]
    """
    if not isinstance(nutriments, dict):
        return []

    facts = []

    for label, key, unit in NUTRIENT_DEFINITIONS:
        raw_value = nutriments.get(f"{key}_100g", nutriments.get(f"{key}_serving"))
        value = _round_value(raw_value)
        if value is not None:
            # OFF stores energy in kJ under "energy_100g" and kcal separately;
            # prefer the kcal specific field which we already targeted above.
            facts.append({"label": label, "value": value, "unit": unit})

    # Append any additional nutrients OFF happens to provide.
    for label, key, unit in EXTRA_NUTRIENT_CANDIDATES:
        if key in _COVERED_KEYS:
            continue
        raw_value = nutriments.get(f"{key}_100g")
        value = _round_value(raw_value)
        if value is not None:
            facts.append({"label": label, "value": value, "unit": unit})

    return facts


def get_translatable_nutrition_labels(nutrition_facts: list) -> list:
    """Return only the nutrient *labels* (not numbers/units) that need translation."""
    return [fact["label"] for fact in nutrition_facts]


# Nutrition facts use a small, fixed vocabulary, so their Arabic labels are
# maintained here as a static, reviewed dictionary rather than being sent
# through the translation API on every request. Values and units themselves
# are never translated (per project requirements).
NUTRIENT_LABEL_AR = {
    "Energy": "الطاقة",
    "Protein": "البروتين",
    "Total Fat": "الدهون الكلية",
    "Saturated Fat": "الدهون المشبعة",
    "Trans Fat": "الدهون المتحولة",
    "Cholesterol": "الكوليسترول",
    "Carbohydrates": "الكربوهيدرات",
    "Sugars": "السكريات",
    "Added Sugar": "السكر المضاف",
    "Dietary Fiber": "الألياف الغذائية",
    "Sodium": "الصوديوم",
    "Calcium": "الكالسيوم",
    "Iron": "الحديد",
    "Vitamin A": "فيتامين أ",
    "Vitamin C": "فيتامين ج",
    "Vitamin D": "فيتامين د",
    "Potassium": "البوتاسيوم",
    "Monounsaturated Fat": "الدهون الأحادية غير المشبعة",
    "Polyunsaturated Fat": "الدهون المتعددة غير المشبعة",
    "Omega 3": "أوميغا 3",
    "Omega 6": "أوميغا 6",
    "Magnesium": "المغنيسيوم",
    "Zinc": "الزنك",
    "Phosphorus": "الفوسفور",
    "Vitamin B12": "فيتامين ب 12",
    "Vitamin E": "فيتامين هـ",
    "Salt": "الملح",
    "Alcohol": "الكحول",
}


def build_arabic_nutrition_facts(nutrition_facts: list) -> list:
    """
    Build the Arabic version of the nutrition facts list. Only the label is
    translated (via the static dictionary above); the numeric value and unit
    stay exactly as-is, per project requirements.
    """
    arabic_facts = []
    for fact in nutrition_facts:
        arabic_facts.append({
            "label": NUTRIENT_LABEL_AR.get(fact["label"], fact["label"]),
            "value": fact["value"],
            "unit": fact["unit"],
        })
    return arabic_facts
