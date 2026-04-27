import base64
import json
import os
import re

import anthropic

SYSTEM_PROMPT = """You are a grocery receipt parser. Extract every purchased item from a receipt image.
Return ONLY a valid JSON array — no markdown, no explanation, no code fences.
Each element must have exactly these fields:
  "item_name": string  (product name, cleaned up, title-cased)
  "category":  one of "pantry", "fridge", or "other"
  "quantity":  string or null  (e.g. "2x", "1 lb", "3 pack", "16 oz" — null if not determinable)

Category rules:
- "pantry"  = shelf-stable foods with an expiration date: canned goods, dry pasta, rice, cereal, crackers, nuts, oil, vinegar, condiments, spices, coffee, tea, snack bars, chips, cookies, baking supplies, bread, tortillas
- "fridge"  = perishable/refrigerated items: dairy (milk, cheese, yogurt, butter, eggs), fresh meat, deli meat, fresh produce (fruit, vegetables, herbs), juice, tofu, hummus, prepared meals, fresh bakery
- "other"   = non-food or no meaningful expiration: cleaning supplies, paper towels, toilet paper, soap, shampoo, vitamins, medicine, batteries, pet food, alcohol (beer/wine/spirits), gift cards, magazines

If ambiguous, lean toward "pantry" for packaged food and "other" for household goods."""

USER_PROMPT = """Extract all purchased items from this grocery receipt and return the JSON array.
Do not include tax lines, subtotals, store info, payment details, or coupon lines — only actual purchased items."""


def _detect_media_type(data: bytes) -> str:
    if data[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    return "image/jpeg"


def parse_receipt(image_path: str) -> list[dict]:
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

    with open(image_path, "rb") as f:
        image_bytes = f.read()

    media_type = _detect_media_type(image_bytes)
    b64_image = base64.standard_b64encode(image_bytes).decode("utf-8")

    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=2048,
        temperature=0,
        system=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": b64_image,
                        },
                    },
                    {"type": "text", "text": USER_PROMPT},
                ],
            }
        ],
    )

    raw = message.content[0].text.strip()
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)

    items = json.loads(raw)

    valid_categories = {"pantry", "fridge", "other"}
    result = []
    for item in items:
        category = str(item.get("category", "other")).lower()
        if category not in valid_categories:
            category = "other"
        result.append(
            {
                "item_name": str(item.get("item_name", "Unknown Item")).strip(),
                "category": category,
                "quantity": item.get("quantity"),
            }
        )
    return result
