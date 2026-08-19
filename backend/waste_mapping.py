WASTE_MAPPING = {
    "battery": {
        "bin": "E-Waste / Hazardous",
        "recyclable": False,
        "disposal": "Do NOT place in regular bins. Take to a designated e-waste drop-off location to prevent chemical leaks."
    },
    "biological": {
        "bin": "Wet / Compost",
        "recyclable": False,
        "disposal": "Place in the organic or compost bin. Keep separate from dry recyclables."
    },
    "brown-glass": {
        "bin": "Glass Recycling",
        "recyclable": True,
        "disposal": "Empty and rinse before placing in the glass recycling bin. Handle carefully."
    },
    "cardboard": {
        "bin": "Paper / Dry Waste",
        "recyclable": True,
        "disposal": "Flatten all boxes to save space. Ensure it is clean and dry."
    },
    "clothes": {
        "bin": "Textile / Donation",
        "recyclable": True,
        "disposal": "If wearable, donate. If torn or unwearable, place in a textile recycling bin."
    },
    "green-glass": {
        "bin": "Glass Recycling",
        "recyclable": True,
        "disposal": "Empty and rinse before placing in the glass recycling bin. Handle carefully."
    },
    "metal": {
        "bin": "Metal Recycling",
        "recyclable": True,
        "disposal": "Clean out any food or liquid residue before placing in the metal/dry recycling stream."
    },
    "paper": {
        "bin": "Paper / Dry Waste",
        "recyclable": True,
        "disposal": "Keep paper dry. Avoid recycling paper heavily soiled with food or grease."
    },
    "plastic": {
        "bin": "Plastic / Dry Waste",
        "recyclable": True,
        "disposal": "Clean the item and place it in the appropriate plastic/dry waste recycling stream."
    },
    "shoes": {
        "bin": "Textile / Donation",
        "recyclable": True,
        "disposal": "Donate if in usable condition. Otherwise, take to a textile/shoe recycling center."
    },
    "trash": {
        "bin": "General Waste",
        "recyclable": False,
        "disposal": "Place in general waste bin. This material is destined for landfill."
    },
    "white-glass": {
        "bin": "Glass Recycling",
        "recyclable": True,
        "disposal": "Empty and rinse before placing in the glass recycling bin. Handle carefully."
    }
}

def get_waste_info(class_name: str) -> dict:
    """Retrieve the bin recommendation and disposal advice for a given waste class."""
    return WASTE_MAPPING.get(class_name, {
        "bin": "Unknown",
        "recyclable": False,
        "disposal": "Item not recognized. Please dispose of cautiously or check local guidelines."
    })
