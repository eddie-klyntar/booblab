# Alpha 32 — Material, Skin, Lighting and Environment Fidelity

## Goal

Improve the perceived fidelity of the existing model and wardrobe without changing the model catalogue, body geometry, simulation physics, Alpha 31 visual modes, or the completed Signature/Classic interfaces.

## Implementation

### Theme-aware stage lighting

The theme presets already define key, fill, rim and hemisphere light colours/intensities plus environment intensity. The stage now applies those values instead of resetting every theme to the same hard-coded lighting rig.

- The key light follows the preset and remains the neutral anchor for skin colour.
- Fill and rim lights receive a restrained blend of the theme accent so the environment feels present without colour-washing the model.
- Hemisphere sky/ground colours and ambient intensity use the preset values.
- Scene environment intensity follows each theme's configured value.
- Missing/optional lighting values fall back to the original Studio rig.

### Skin response

- Skin uses a more restrained physical sheen with a warm specular colour, reduced specular intensity and a skin-appropriate IOR.
- Broad warm-to-neutral undertone variation and fine grain are kept procedural and anchored to the model's rest coordinates.
- Pore detail is represented as a small height field passed through the existing derivative-based bump routine, rather than adding uncorrelated RGB noise directly to the view-space normal.
- Roughness variation is reduced and clamped so highlights remain soft and stable across complexion presets.

### Fabric response

- Fabric IOR and specular intensity now respond to the material profile's roughness, sheen and metalness.
- Silk and satin use slightly higher dielectric IOR defaults; metallic finishes retain full metal specular response.
- Existing fabric-specific colour, roughness, sheen, bump, alpha and construction details remain in place.

### Reflection-map colour handling

The procedural Studio reflection canvas is marked as sRGB and uses explicit mip filtering so its sampled highlight colours are interpreted consistently with the renderer's colour pipeline.

## Compatibility boundaries

- No GLB assets or geometry are changed.
- No physics constants, model proportions, wardrobe fit controls, or saved-look schemas are changed.
- No new remote textures, image requests or runtime dependencies are introduced.
- Alpha 31's original 17 modes, eight diagnostic modes, Signature UI and Classic UI are retained.
- All new material work remains behind the existing material creation path; the safe renderer fallback remains available.

## Local validation checklist

1. Compare Default Studio against Christmas, Halloween, Summer, Cyberpunk, Aurora, Sakura, Desert, Glasshouse, Rainy Window, Midnight Gallery, Golden Hour Loft, Autumn Conservatory and Deep Ocean.
2. Confirm theme lighting changes are visible on the model, but complexion remains recognisable and the key light does not clip highlights.
3. Cycle the complexion presets and a custom skin colour; inspect broad shading, fine grain, pores and specular highlights at normal and zoomed views.
4. Compare matte cotton, satin, silk, velvet, metallic, leather and the remaining fabric presets.
5. Test Bras and the three clothing-panel styles, including transparent fabrics and trim.
6. Switch models, switch visual modes, open/close wardrobe and theme dialogs, and return to Studio.
7. Test the browser's lower-quality and lite modes; confirm no shader compile/link messages and no meaningful frame-rate regression.
8. Check reduced-motion preferences and ensure environment motion remains reduced as before.

The Alpha 32 PR is merged and the visual modes/UI were accepted by the project owner. Re-run this browser/WebGL matrix during final Alpha 34 release validation on the target device.

### Shared runtime module identity

Christmas ornaments and snow effects now import the same versioned input, physics, skin-material, and stage modules as the main simulator. Their entry modules use explicit cache-busted URLs so a refreshed Alpha 32 build does not retain the older accessory module graph.
