# Wardrobe, fabrics, themes and saved looks

**Current refinement:** BoobLab 0.2.0-alpha.27 — Clothing Scope Reset

## Wardrobe

The wardrobe is independent of model proportions and environment themes. It now separates bra constructions from torso-covering clothing panels.

### Garment styles

The bra catalogue contains seventeen wearable profiles plus the adult-only No Bra visibility option. The original twelve profiles remain available; Alpha 19 adds five more structured constructions:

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
13. Push-up
14. Padded plunge
15. Underwire full cup
16. Wireless seamless
17. T-shirt bra

The styles start from the rigged garment mesh, then apply deterministic UV-driven geometry profiles. The corrected deformer uses Y for vertical height and Z for forward projection, shapes the lower padding and support zones, and keeps the top attachment edge and lower hem stable. Each adjustment starts from the original mesh geometry, so repeated changes do not accumulate deformation. Padding, support/lift, cup coverage, strap width and band width are independently adjustable. The underwire option is currently a lower-cup seam detail in the material shader, not a separate physical wire mesh.

The five Alpha 19 additions now have stronger construction profiles: Push-up and Padded plunge add pronounced lower-cup and inward fullness; Underwire full cup adds more height and outer support; Wireless seamless uses a softer, less padded profile; and T-shirt bra uses a rounder, evenly padded cup. These remain procedural profiles over the existing cup meshes, not five separately sculpted garment assets. Halter and Racerback keep the source asset's standard strap route because the current GLB contains one shared tie/strap mesh rather than separate routing geometry.

### Current clothing collection — Alpha 27

The Clothing category intentionally contains only the three original styles:

- **Sports bra · full coverage** — a high-coverage compression panel with a defined support band.
- **Fitted crop top** — a close-fitting, shorter torso panel.
- **Sleeveless tank top** — a longer torso panel with a simple high front neckline.

Alpha 27 removes the twelve later experimental styles. Their appearance depended on painted shader accents and, in the Alpha 25–26 experiments, raised geometry that broke into visible fragments on the shipped model. The raised-shell, button/placket and wrap-seam experiments have been reverted to the Alpha 24 garment-panel implementation.

These three options are still skinned panels derived from the available torso surface, not independent tailored garments. No sleeves, shoulders, lower-body pieces or unsupported garment volume are implied. The three retained coverage profiles remain separate, and the existing fabric, colour, trim, opacity and saved-look controls continue to apply.

Saved looks that contain one of the removed garment IDs are normalized to the default Sports bra selection when loaded.

### Alpha 23 material refinement### Alpha 23 material refinement

The eighteen existing fabric choices now have separate physical material profiles and shader surface signatures. Each preset sets its own roughness, sheen amount and roughness, metalness, clearcoat, bump strength, roughness response and texture repeat. The procedural texture builder produces separate height and roughness maps from the same local weave/pattern design; lace, mesh and sheer retain their alpha-map behaviour. The material system uses no downloaded images or new GLB assets.

The surface signatures are deliberately different:
- **Cotton:** irregular cross-weave and small yarn slubs; very matte.
- **Satin:** directional warp filaments, a tight smooth highlight and low surface relief.
- **Silk:** finer filaments and occasional slubs, with a softer, more continuous sheen than satin.
- **Velvet:** directional short pile and a deep, diffuse nap response.
- **Lace / Mesh / Sheer:** distinct thread, net and fine-woven surface relief; their existing transparency behaviour is retained.
- **Metallic:** brushed directional striations with high metalness rather than a generic bright gloss.
- **Ribbed knit / Jersey / Wool:** pronounced ribs, smaller jersey loops and larger irregular wool fibres respectively.
- **Glitter:** individual flecks and occasional bright particles, rather than a uniformly glossy surface.
- **Denim:** diagonal twill and cross yarns.
- **Leather:** fine pores, grain and low-intensity creasing.
- **Chiffon / Organza:** soft fine weave versus a crisper, more reflective open cross-weave.
- **Suede:** matte directional nap.
- **Embroidery:** raised thread motifs and relief.

The common fabric grain and generic pink highlight were reduced so these selected material features control the visual identity. All maps are generated locally in the browser and are disposed with their materials; no new catalogue items, downloaded textures or model assets are added.

### Alpha 22 garment pattern refinement

The clothing panels are now clipped triangle-by-triangle against the actual curved neckline and lower hem, rather than selecting entire source triangles by their centroid. New boundary vertices interpolate the source surface position and normal, blend the original four skin influences, and renormalize the weights. This removes the jagged, torn-looking edge that appeared in the first Alpha 21 sports-bra panel.

The sports-bra panel now uses a higher scooped centre neckline, higher side coverage, a defined elastic underband and subtle construction seams. Crop top and tank top retain independent coverage profiles. Piping and underband stitching are rendered in the clothing shader.

The model asset is still cropped before the shoulders. This allows upper-torso support tops, crop tops and tank panels, but it does not provide the shoulder surface needed for full-length straps or a true racerback. Browser/WebGL validation on the four shipped GLBs is still required.

### Clothing category

Wardrobe Studio now has a separate Clothing category alongside Bras. It offers:

- Sports bra · full coverage — a high-coverage compression panel with a broad underband.
- Fitted crop top — a longer torso panel with a lower hem.
- Sleeveless tank top — a high-coverage torso panel with a higher neckline and more open side profile.

These are generated as separate skinned surface meshes from the selected model's own torso geometry. Their vertices preserve the torso's skin indices and weights, and the generated panels are offset slightly from the skin so they render as opaque fabric rather than recolouring the body. Switching to Clothing hides the cup/tie/band meshes; switching back to Bras hides all clothing panels. Existing fabric, colour, trim, opacity and saved-look settings apply to both categories.

The present GLBs are cropped upper-torso/bust assets, not full-body models. The initial clothing category therefore covers sports-bra, crop-top and tank-top silhouettes on the available torso surface. It does not yet claim to provide sleeves, a complete dress, skirts, trousers or lower-body clothing. Those require a larger body asset with shoulders/arms, waist, hips and lower-body geometry, plus additional rigging and fit/collision work.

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
- Denim
- Leather
- Chiffon
- Jersey knit
- Wool knit
- Organza
- Suede
- Embroidery

The sheer fabric uses an adjustable physical material with a procedural micro-weave texture. Its default opacity is 68%, with a selectable range of 42–92%, so the fabric remains visibly identifiable while the model's non-explicit surface shape can be seen through it. The material uses a fine alpha weave, subtle bump, visible sheen, depth sorting, and the existing garment edge/trim shader.

Lace, mesh, sheer, chiffon and organza use procedural alpha patterns. Denim twill, leather grain, jersey loops, wool knit, suede nap, embroidery motifs, ribbed knit and glitter use generated surface detail. Chiffon and organza share the adjustable opacity control with Sheer. Textures are generated locally in the browser; no remote assets are required.

### Garment and anatomical scope

The wardrobe styles modify the existing garment meshes and do not add explicit anatomical detail. The model remains a fictional adult, non-explicit 3D presentation.

### Fit, construction and saved looks

- Cup padding, lift/support and coverage are independent runtime controls.
- Strap and band widths modify the original cord geometry, returning to that source geometry before each adjustment; deformation tapers to zero at open ends to preserve the cup connections.
- Underwire is currently represented by a lower-cup shader seam accent; a separate rigged metal wire mesh is a future refinement.
- Trim colour is independently selectable and is now passed into the cup shader.
- Existing saved looks remain readable. Older snapshots without the Alpha 19 fit fields receive defaults based on their selected bra style.
- The current model library contains an upper-torso surface, bra cups, ties and bands. Alpha 21 generates clothing panels from the skinned torso surface; complete dresses, sleeves and lower-body clothes still need larger model assets and dedicated garment fit/collision work.

## Environment themes

The library contains ten distinct environments. They are separate from the Studio visual shader modes and do not apply a full-screen colour filter to the model.

| Theme | Environment treatment |
|---|---|
| Default Studio | Neutral portrait stage with slow moving softbox sweeps and a faint floor reflection. |
| Christmas Wonderland | Alpine twilight, layered snowy silhouettes, falling snow, low drifting mist, fur trim and the animated bell. |
| Halloween | Moonlit gothic edge architecture, slow ground fog, rising embers and a gently breathing moon halo. |
| Valentine | Muted rose bokeh, delicate side branches and softly drifting rose petals. |
| Summer Escape | Coastal dusk with a glowing side sun, animated water glints and slow wave shimmer at the lower edges. |
| Cyberpunk | Dark neon city accents, pulsing side signs, animated window lights and moving scan streaks. |
| Aurora Borealis | Polar night with slowly undulating aurora ribbons and sparse stars. |
| Sakura at Dusk | Japanese garden at sunset, branch silhouettes and rotating, drifting cherry blossoms. |
| Desert Dusk | Warm twilight with drifting dust, animated heat shimmer and a softly pulsing side sun. |
| Glasshouse | Dark conservatory with drifting sunbeams, gently moving light and floating pollen. |

### Rendering and fidelity

- A dedicated 2D scenery canvas is generated locally at a capped high resolution. A separate transparent motion canvas sits above it and below the Three.js portrait canvas.
- Each theme has its own scenery composition and motion language, rather than sharing one background with a different colour overlay or generic particle animation.
- A lightweight instanced Three.js particle layer supplies an additional depth cue behind the model; a 2D motion pass adds the larger theme-specific weather and light animation.
- Stage lights use one fixed neutral key, fill, rim and ambient setup; selecting a theme never changes model lighting or camera framing.
- The shared portrait edge vignette shades RGB only and preserves alpha. Skin vertex-colour alpha is removed while retaining RGB, so opaque skin stays opaque; sheer/mesh/lace fabric transparency remains controlled by its wardrobe material.
- Decorative scenery and animated particles are weighted toward the outer margins, leaving a low-contrast centre behind the portrait. Snow may pass through the open backdrop naturally, but the movement layer is always composited behind the model.
- Environment selection does not replace or recolour the model's materials, modify the GLB, change the rig, or affect wardrobe settings.
- The existing Christmas snow, fur trim and animated bell remain available.
- Motion redraw is throttled to 30 fps, pauses in hidden tabs, and respects the system reduced-motion preference.
- All scenery, motion, and particle assets are generated in the browser. No external image/texture download or Blender step is required.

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

## Interface refinement

- Removed the Buy Me a Coffee/support shortcut; project attribution remains in the GitHub repository and license notices.
- Grouped Models, Studio, Wardrobe and Themes in a higher-contrast toolbar.
- Improved mobile toolbar layout and control focus states.
- Kept the privacy and project links in the compact footer.

## Architecture

- `site/js/wardrobe.js`: garment profiles, fabric catalogue, colour palette, material pattern maps and saved-look UI.
- `site/js/themes.js`: ten-theme catalogue and theme picker.
- `site/js/themeEnvironment.js`: high-resolution procedural backdrops and animated camera-space atmosphere.
- `site/js/stage.js`: fixed portrait lighting, camera framing and background-theme integration.
- `site/js/look.js`: fabric material parameters, alpha maps and transparency.
- `site/js/main.js`: applies model, wardrobe and theme changes; rebuilds Christmas attachments after geometry changes.
- `site/index.html`: Wardrobe Studio, Theme Library and application toolbar.

## Validation notes

The browser-side modules and catalogue/interface wiring are updated in the repository. Alpha 20 includes static syntax, geometry-repeatability and endpoint-preservation smoke checks; actual browser/WebGL appearance still needs to be checked on the target models. The user should visually test all ten environments, theme switching while a model is loaded, particle layering, reduced-motion behaviour, and the existing wardrobe/save workflows. Hardware-specific colour response and rendering performance still require browser testing.


## Alpha 34 — Saved-look portability and recovery

Saved looks now have explicit create, load, update, rename, duplicate and delete actions. Use Export JSON to back up or move the complete local library to another browser, and Import JSON to merge a previously exported library. The importer also accepts the original booblab.savedLooks.v1 array format.

Each snapshot preserves the selected model, complexion/custom skin colour, geometry, wardrobe, environment theme and optional detail state. On restore, geometry and wardrobe still pass through the runtime normalizers. The app reports when data is stored only for the current tab or page because persistent browser storage is blocked; export a JSON backup in those cases.
