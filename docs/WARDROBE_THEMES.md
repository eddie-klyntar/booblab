# Wardrobe, fabrics, themes and saved looks

**Release target:** BoobLab 0.2.0-alpha.3 — Wardrobe & Theme Studio

## Wardrobe

The wardrobe is independent of model proportions and environment themes.

### Garment styles

The first catalogue contains twelve runtime cup-profile variants:

1. Triangle
2. Balconette
3. Plunge
4. Full coverage
5. Bandeau (strapless presentation)
6. Sports
7. Bralette
8. Sweetheart
9. Longline
10. Halter
11. Racerback
12. Demi cup

The styles start from the rigged garment mesh, then apply deterministic UV-driven geometry profiles. Each style resets from the original mesh geometry before applying its profile, so repeated style changes do not accumulate deformation.

### Colours

The palette contains 32 named colours plus a custom colour picker. Colour selection is independent of garment style and fabric.

### Fabric and finishes

- Cotton
- Satin
- Silk
- Velvet
- Lace
- Mesh
- Sheer / transparent
- Metallic
- Ribbed knit
- Glitter

The sheer fabric uses a transparent physical material with an adjustable opacity control. The underlying model remains the same rigged surface; there is no separate hidden/censor switch. Lace, mesh, ribbed and glitter finishes use procedural canvas alpha/detail maps rather than remote assets.

## Environment themes

Six independent themes are included:

- Default Studio
- Christmas Wonderland
- Halloween
- Valentine
- Summer Escape
- Cyberpunk

Themes change the scene lighting and background independently of the selected model and wardrobe. Christmas remains available with its snow, fur trim and animated bell. Other themes use environment-specific backgrounds, lighting and lightweight CSS particle/atmosphere effects.

## Saved looks

Saved looks are stored in browser localStorage under `booblab.savedLooks.v1`.

A saved look captures:
- model preset
- complexion preset
- bra style
- fabric and finish
- fabric colour and sheer opacity
- selected theme
- geometry fine-tuning settings

The UI supports save, load, duplicate and delete. There are no accounts or cloud uploads. Users can delete saved looks from the Wardrobe Studio.

## Architecture

- `site/js/wardrobe.js`: garment profiles, fabric catalogue, colour palette, material pattern maps and saved-look UI.
- `site/js/themes.js`: theme catalogue and theme picker.
- `site/js/stage.js`: dynamic theme lighting and background application.
- `site/js/look.js`: fabric material parameters, alpha maps and transparency.
- `site/js/main.js`: applies model, wardrobe and theme changes; rebuilds Christmas attachments after geometry changes.
- `site/index.html`: Wardrobe Studio and Theme Library interfaces.

## Validation notes

The browser-side modules are syntax-checked and the catalogue/interface wiring is verified before commit. The user should test garment silhouettes, sheer transparency, theme changes and local save/load in the browser. Hardware-specific rendering and Blender-generated garment topology still require visual testing.
