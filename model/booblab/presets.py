"""BoobLab Blender model-generation helpers."""

APPEARANCES = [
    {
        "id": "light",
        "name": "Light",
        "skinColor": "#d0a087"
    },
    {
        "id": "warm",
        "name": "Warm",
        "skinColor": "#b98264"
    },
    {
        "id": "olive",
        "name": "Olive",
        "skinColor": "#9b704f"
    },
    {
        "id": "brown",
        "name": "Brown",
        "skinColor": "#80543d"
    },
    {
        "id": "deep",
        "name": "Deep",
        "skinColor": "#583a2e"
    }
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
