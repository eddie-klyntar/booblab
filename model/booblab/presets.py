"""BoobLab Blender model-generation helpers."""

APPEARANCES = [
    {"id": "light", "name": "Light", "skinColor": "#d0a087", "undertone": "neutral"},
    {"id": "warm", "name": "Warm", "skinColor": "#b98264", "undertone": "warm"},
    {"id": "olive", "name": "Olive", "skinColor": "#9b704f", "undertone": "olive"},
    {"id": "brown", "name": "Brown", "skinColor": "#80543d", "undertone": "warm"},
    {"id": "deep", "name": "Deep", "skinColor": "#583a2e", "undertone": "neutral"},
    {"id": "porcelain", "name": "Porcelain", "skinColor": "#efd5c8", "undertone": "cool"},
    {"id": "fair-rose", "name": "Fair Rose", "skinColor": "#e8c2b2", "undertone": "cool"},
    {"id": "peach", "name": "Peach", "skinColor": "#dfb59a", "undertone": "warm"},
    {"id": "light-golden", "name": "Light Golden", "skinColor": "#d1a17d", "undertone": "golden"},
    {"id": "warm-beige", "name": "Warm Beige", "skinColor": "#c28d6e", "undertone": "warm"},
    {"id": "honey", "name": "Honey", "skinColor": "#b9805d", "undertone": "golden"},
    {"id": "amber", "name": "Amber", "skinColor": "#a97455", "undertone": "warm"},
    {"id": "caramel", "name": "Caramel", "skinColor": "#956247", "undertone": "golden"},
    {"id": "copper", "name": "Copper", "skinColor": "#89583e", "undertone": "warm"},
    {"id": "chestnut", "name": "Chestnut", "skinColor": "#754a35", "undertone": "neutral"},
    {"id": "cocoa", "name": "Cocoa", "skinColor": "#634132", "undertone": "cool"},
    {"id": "deep-walnut", "name": "Deep Walnut", "skinColor": "#50342b", "undertone": "neutral"},
]

from copy import deepcopy

PRESETS = [
    {
        "id": "classic",
        "name": "Classic",
        "description": "The original reference geometry.",
        "detail": "Reference · teardrop profile",
        "asset": "models/classic.glb",
        "adultAsset": "models/classic-18plus.glb",
        "geometry": {"size": 1.0, "width": 1.0, "projection": 1.0, "vertical": 1.0,
                     "spacing": 1.0, "fullness": 1.0, "shape": "teardrop"},
        "physics": {"frequencyScale": 1.0, "dampingScale": 1.0, "contactRadiusScale": 1.0},
        "fabricColor": "#8c0019",
    },
    {
        "id": "petite",
        "name": "Petite",
        "description": "Compact proportions with a softer vertical profile.",
        "detail": "Compact · petite profile",
        "asset": "models/petite.glb",
        "adultAsset": "models/petite-18plus.glb",
        "geometry": {"size": 0.93, "width": 0.94, "projection": 0.91, "vertical": 0.96,
                     "spacing": 1.02, "fullness": 0.91, "shape": "compact"},
        "physics": {"frequencyScale": 1.06, "dampingScale": 1.04, "contactRadiusScale": 0.8742},
        "fabricColor": "#a21e43",
    },
    {
        "id": "fuller",
        "name": "Fuller",
        "description": "More volume and forward projection with a rounded profile.",
        "detail": "Rounded · fuller profile",
        "asset": "models/fuller.glb",
        "adultAsset": "models/fuller-18plus.glb",
        "geometry": {"size": 1.08, "width": 1.07, "projection": 1.12, "vertical": 1.05,
                     "spacing": 1.0, "fullness": 1.13, "shape": "round"},
        "physics": {"frequencyScale": 0.94, "dampingScale": 1.08, "contactRadiusScale": 1.1556},
        "fabricColor": "#7d2447",
    },
    {
        "id": "wide",
        "name": "Wide-set",
        "description": "Wider spacing with a flatter, broader profile.",
        "detail": "Broad · wide-set profile",
        "asset": "models/wide.glb",
        "adultAsset": "models/wide-18plus.glb",
        "geometry": {"size": 1.02, "width": 1.05, "projection": 0.96, "vertical": 1.0,
                     "spacing": 1.16, "fullness": 0.97, "shape": "wide"},
        "physics": {"frequencyScale": 1.0, "dampingScale": 1.0, "contactRadiusScale": 1.071},
        "fabricColor": "#8b3b58",
    },
]


def get_preset(preset_id):
    for preset in PRESETS:
        if preset["id"] == preset_id:
            return deepcopy(preset)
    raise KeyError(f"Unknown BoobLab model preset: {preset_id}")
