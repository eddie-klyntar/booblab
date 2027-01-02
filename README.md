<p align="center"><img src="branding/hero.svg" alt="BoobLab custom hero banner" width="100%" /></p>

<div align="center">
  <h1><img src="branding/logo.svg" width="48" height="48" alt="" /> BoobLab</h1>
  <p><strong>An interactive browser-based 3D soft-body physics studio with configurable models, wardrobe systems, visual modes and local saved looks.</strong></p>
  <img alt="Platform: Web" src="https://img.shields.io/badge/Platform-Web-4285F4?style=for-the-badge" />
  <img alt="Stack: JavaScript" src="https://img.shields.io/badge/Stack-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=white" />
  <img alt="Stack: Three.js" src="https://img.shields.io/badge/Stack-Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white" />
  <img alt="Status: Release 1" src="https://img.shields.io/badge/Status-Release%201-0E8A16?style=for-the-badge" />
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" />
  <img alt="GitHub stars" src="https://img.shields.io/github/stars/eddie-klyntar/booblab?style=flat-square" />
  <img alt="Open issues" src="https://img.shields.io/github/issues/eddie-klyntar/booblab?style=flat-square" />
  <img alt="Last commit" src="https://img.shields.io/github/last-commit/eddie-klyntar/booblab?style=flat-square" />
  <img alt="GitHub forks" src="https://img.shields.io/github/forks/eddie-klyntar/booblab?style=flat-square" />
  <img alt="GitHub watchers" src="https://img.shields.io/github/watchers/eddie-klyntar/booblab?style=flat-square" />
  <img alt="Top language" src="https://img.shields.io/github/languages/top/eddie-klyntar/booblab?style=flat-square" />
  <img alt="Monthly commit activity" src="https://img.shields.io/github/commit-activity/m/eddie-klyntar/booblab?style=flat-square" />
</div>

<p align="center"><img src="branding/project-map.svg" alt="BOOBLAB project profile infographic" width="100%" /></p>


---

## Release profile

BoobLab is a browser-based interactive 3D studio. Its distinguishing work is the combination of configurable model assets, rig-level shape profiles, a fixed-step soft-body solver and a highly customisable presentation layer.

### System map

```mermaid
flowchart TD
 A[Model catalogue] --> B[Model and rig selection]
 B --> C[Shape profile and parameters]
 C --> D[Fixed-step soft-body simulation]
 E[Input: mouse, touch, motion] --> D
 F[Environment and lighting] --> G[Three.js renderer]
 D --> G
 H[Wardrobe and saved looks] --> B
```

### Release 1 verification boundary

The repository documents automated asset/contract tests and a reproducible static web package. Manual browser/WebGL coverage across target devices and outstanding voice-clip rights confirmation remain separate release checks. A successful test suite is not a substitute for those checks.

### Project identity and attribution

BoobLab builds on the MIT-licensed Booboink project by SlimeCodex. Preserve the upstream attribution and required licence notices when modifying or redistributing the project.


**Current product release:** Release 1  
**Release identifier:** 1  
**Final development baseline:** `0.2.0-alpha.34` (Alpha 34)  
**Release status:** The planned Alpha 31–34 feature roadmap is complete. Target-device/WebGL checks and voice-clip rights confirmation remain distribution checks.


An interactive, browser-based 3D soft-body physics simulator featuring a multi-model library of fictional adult forms.

BoobLab builds on the MIT-licensed Booboink project by SlimeCodex. Original source attribution and required license notices are retained.

## Release 1 at a glance

- Three.js 0.170.0 renderer and bundled modules
- Eight distinct, rig-compatible GLB model assets: Classic, Petite, Fuller, Wide-set, Narrow Frame, Broad Frame, Deep Frame, and Tall Frame
- Eighteen selectable live rig-level shape profiles layered over the selected model asset
- Blender signed-distance-field model generator with size, width, projection, vertical, spacing, fullness, and shape-family parameters
- Fixed-step 240 Hz, mass-aware reduced-order soft-body solver with progressive stiffness, damped tip masses, unilateral contact and bounded constraints
- Mouse, touch, and device-motion input
- Fifteen animated portrait-first environment themes with layered procedural scenery, theme-specific weather and light motion, per-theme key/fill/rim/ambient lighting, a neutral key-light anchor for skin tones, and adaptive-quality rendering
- Wardrobe Studio with 17 bra profiles plus a separate Clothing category that generates skinned sports-bra, crop-top and tank-top coverage meshes at runtime; 18 fabric finishes and persistent saved-look settings; the Clothing catalogue is intentionally limited to these three original styles
- Twenty-five shader-backed Studio visual modes, procedural audio, zoom, snow effects, and adaptive quality
- BoobLab Signature as the default distinct navy/slate studio control-deck interface, with the original toolbar preserved as a selectable Classic layout
- Runtime controls for additional geometry adjustments
- Twenty-five complexion/undertone presets plus a custom skin-colour picker, independent of geometry


## Release 1 — First numbered release

Release 1 is the first numbered BoobLab product release and packages the completed feature roadmap delivered through Alpha 31–34. The final pre-release development identifier remains `0.2.0-alpha.34`; it is preserved in the in-app About page and the historical version record rather than being erased or reused as the current product label.



- Completes the saved-look lifecycle: create, load, update, rename, duplicate and delete.
- Adds versioned JSON import/export for backup and transfer, with support for legacy saved-look arrays.
- Keeps existing saved-look storage compatible and reports local-device, tab-only or memory-only retention when browser storage is restricted.
- Makes failed restores visible and keeps the Studio panel open rather than treating a failed model load as a successful restore.
- Adds runtime contracts for saved-look handling and a reproducible static web package with import-map, model-asset, version and ZIP-integrity checks.
- GitHub Actions attaches a versioned web ZIP as a workflow artifact; it does not publish or deploy the app automatically.
- Carries forward the manual browser/WebGL matrix and outstanding voice-clip rights confirmation in docs/RELEASE_1.md and docs/ALPHA34_RELEASE_CHECKLIST.md.

## Version 0.2.0-alpha.33 — Regression and model/wardrobe compatibility

The regression suite checks catalogue parity with the Blender preset source, all sixteen standard and 18+ GLB assets, the five-bone rig and skinned mesh attributes, adult-variant accessory topology, the eight model entries, eighteen live shape profiles, and the wardrobe's bra/fabric/clothing/colour catalogues.

Runtime guards validate the model catalogue before the gallery is built and normalize saved geometry and wardrobe snapshots before applying them. GitHub Actions runs the Python asset/contracts tests, Node runtime-normalization tests, and JavaScript module syntax checks on pull requests to `main`.

Run the checks locally from the repository root:

```powershell
py -m unittest discover -s tests -p "test_*.py" -v
node --test tests/*.test.mjs
```

## Run locally

Requires Python 3 and a browser with WebGL 2.

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8000/.

Create the validated static web release ZIP with:

```powershell
py tools/package_release.py
```

The Release 1 ZIP is written to `dist/booblab-release-1-web.zip` by default and can be used as the static-site deployment payload.

For device-motion testing over a trusted local network, use the HTTPS helper:

```powershell
py serve.py
```

The helper creates a self-signed certificate in `out/` using OpenSSL.

## Cloudflare deployment

BoobLab Release 1 is a static site served directly from `site/`. The repository includes a Wrangler configuration and a pinned Wrangler CLI for Cloudflare Workers Static Assets. See [the Cloudflare deployment guide](docs/CLOUDFLARE_DEPLOYMENT.md) for the one-time Git connection and public-release checks. Cloudflare Workers Builds handles deployment; GitHub Actions remains responsible only for regression checks and packaging.

## Version 0.2.0-alpha.5 — Integrated 18+ Surface Workflow

The age gate, introduced in Alpha.3.2, adds a first-run acknowledgement before the 3D runtime loads:

- Separate confirmations for age 18+, opt-in to the adult-oriented app, and model/asset permission.
- Standard Mode remains the default built-in presentation.
- The main 3D module is loaded only after all acknowledgement checks pass.
- Background controls are inert while the gate is active, keyboard focus stays inside it, and Escape cannot dismiss it.
- Acknowledgement is stored on the device in localStorage, with sessionStorage fallback if persistent storage is blocked.
- A Reset 18+ acknowledgement control is available in Privacy.
- The acknowledgement stores only flags, a schema version and a timestamp; no date of birth or identity document is requested.

**Important:** this is user self-attestation, not identity checking or formal age verification. It can be reset or bypassed by clearing browser storage. A public release must separately assess age-assurance requirements in each distribution jurisdiction.

Alpha.5 replaces the separate overlay geometry with a user-authored sculpt integrated into the existing body surface:

- A helper creates an independent body_18plus copy while keeping the Standard Mode body untouched.
- The user sculpts that duplicate once, preserving vertex count and order.
- The builder transfers authored vertex displacement to all four model variants. Original body vertex colours are preserved; Vertex Paint edits from the authoring file are intentionally ignored.
- The builder patches only body positions and normals in each GLB. Clothing, materials, skin weights, rig nodes and all non-body data remain unchanged.
- A single Windows helper creates and opens the authoring workspace, then resumes the build after Blender is saved and closed.
- Standard Mode remains the default; the 18+ Details switch starts Off and saved looks remember its state.
- Generation instructions are in docs/18PLUS_DETAILS.md.

## Version 0.2.0-alpha.33 — Regression Protection and Model/Wardrobe Compatibility

- Validates the eight-model/25-appearance catalogue against its schema, unique IDs, asset paths, Blender geometry families, finite physics profiles and complexion data before the gallery starts.
- Normalizes restored geometry and wardrobe snapshots so legacy or malformed saved values fall back to safe supported settings.
- Keeps the adult-only No Bra style gated to 18+ Details and the Bras category.
- Adds automated checks for all sixteen standard/adult GLB assets, their five-bone rig, skinned mesh attributes, accessor bounds and paired wardrobe topology.
- Adds parity checks between the shipped model/appearance catalogue and the Blender preset source, plus coverage for all eighteen shape profiles and wardrobe catalogues.
- Adds GitHub Actions regression CI for Python asset/contracts tests, Node runtime-normalization tests and JavaScript module syntax checks.
- Fixes the Embroidery texture-pattern identifier so the intended procedural embroidery maps are actually selected.

## Version 0.2.0-alpha.32 — Material, Skin, Lighting and Environment Fidelity

- Applies each theme's authored key, fill, rim and hemisphere lighting profiles to the actual stage and uses its environment intensity.
- Adds restrained theme-accent response to fill/rim lights while keeping a neutral key-light anchor for skin-tone consistency.
- Refines procedural skin undertones, roughness variation, specular response and pore-scale height detail.
- Gives fabric materials IOR/specular response based on their roughness, sheen and metalness.
- Corrects sRGB and mip-filter handling for the procedural Studio reflection map.
- Aligns Christmas accessory and snow effects with the shared active input, physics, skin-material and Stage modules.

## Version 0.2.0-alpha.31 — BoobLab Signature & Experience

- Introduces BoobLab Signature as the default interface: a dedicated left-side Workspace rail, separated status and instrument trays, compact right-edge utilities, and responsive mobile navigation establish a distinct studio control-deck layout. Persistent HUD elements stay translucent and defer to the model and active workspace.
- Preserves the previous toolbar as a selectable Classic interface. The layout preference is saved locally under a stable version-independent key and survives reloads and app updates.
- Keeps the existing controls and application systems shared by both layouts; switching layouts does not duplicate the scene, model, physics, wardrobe, themes or statistics state.
- Expands Studio visual modes from 17 to 25 with Clay, Surface Normals, Depth Map, Curvature, Silhouette, Motion Field, Contours and Cinematic shader-backed modes.
- Expands portrait-first environments from 10 to 15 with Rainy Window, Midnight Gallery, Golden Hour Loft, Autumn Conservatory and Deep Ocean.
- Gives each new environment its own procedural background composition, lighting profile and restrained motion language, with details concentrated around the edges to protect the model's visual priority.
- Refines the new environment's particle loops, backdrop transitions, responsive dock behaviour and reduced-motion handling. Existing models, wardrobe, 18+ assets, audio, physics and persistent Stats storage remain in place.
- Adds a dedicated 25-mode selector grouped into Studio looks, Analysis and Effects; each mode is selected directly instead of cycling one-by-one.
- Preserves the active visual mode across model switches and 18+ detail reloads, and restores the original Studio materials immediately if a graphics driver rejects a visual shader.
- Refines the FPS indicator, moves presentation/18+ status into a separate status strip, and labels the Signature / Classic layout switch explicitly.

## Version 0.2.0-alpha.30 — Persistent Statistics & Simulation Analytics

- Adds a local-only analytics subsystem with a stable storage key and schema independent of release versions. A hard refresh or new deployment in the same browser tab resumes the current session.
- Tracks session duration, interactions, drag gestures and pointer distance, boinks by impact class/source, jiggles, sensor events, model/mode/wardrobe/shape/appearance/theme changes, and adult-detail/zoom toggles.
- Adds physics telemetry from the fixed-step solver: solver steps, dropped simulation time, active motion, oscillation events, peak displacement, spring speed, compression and motion energy.
- Adds renderer telemetry: average/minimum/peak FPS, frame-time average and spikes, draw calls, triangles, WebGL geometries/textures/programs, canvas resolution, pixel ratio, quality changes and context losses.
- Adds a Stats dashboard with session and lifetime summaries, model/mode usage, minute-bucket activity/performance charts, and up to 60 saved sessions.
- Supports JSON and CSV export, per-session deletion, new-session reset, history clearing and complete local analytics deletion. Data stays in local browser storage; no session telemetry is uploaded.
- Aligns HUD and input imports with the current Stage/Physics modules so stats and quality controls observe the same renderer, camera and sensor instances.

## Version 0.2.0-alpha.29 — Frame Fit & Visual Fidelity

- Normalizes cup padding, lift, coverage and support offsets against each cup's authored width, height and depth, helping the existing bra profiles stay proportionate across petite, fuller, wide-set and Alpha 28 frame models.
- Corrects the Deep Frame / Tall Frame axis assignment: local Y is vertical height and Z is forward depth. Deep Frame now adds Z depth; Tall Frame adds Y height. Standard and optional 18+ GLBs, catalogue metadata and Blender presets stay aligned.
- Raises the Thermal sensor render target from 320 to 960 pixels across the model width and expands the thermal source map from 256 to 512 pixels.
- Reduces excessive random mottling in Thermal and X-ray while preserving their visual palettes and motion/contact response.
- Expands the film source map to 1024 pixels and the touch-heat buffer to 256 pixels.
- Aligns Heat, Look, Modes and the main application to one cached Stage renderer instance, fixing heat-pointer input attaching to a detached renderer.

## Version 0.2.0-alpha.28 — Model Library Expansion

- Expands the selectable rigged GLB library from four to eight models with Narrow Frame, Broad Frame, Deep Frame and Tall Frame variants.
- Adds four matching optional 18+ GLB variants and extends the model-surface build helper to cover all eight assets.
- Adds `modelScale` to the canonical Blender presets and applies it to the rig root, so frame variants are reproducible by the model builder.
- Expands the live rig-level shape profile collection from ten to eighteen options while retaining the seven fine-tuning controls.
- Expands the complexion/undertone palette from seventeen to twenty-five presets; custom colour remains available and complexion remains independent of geometry.
- Keeps frame names descriptive and anatomy-based. The cropped torso assets do not contain faces or full-body features, so the catalogue does not assign ethnicity labels to them.

## Version 0.2.0-alpha.27 — Clothing Scope Reset

- Restores the original three-style Clothing catalogue: Sports bra, Crop top and Tank top.
- Removes the twelve later experimental styles because their procedural results did not look convincing on the available cropped torso models.
- Reverts the Alpha 25–26 raised-shell, placket/button and wrap-detail experiments after browser testing showed fragmented geometry.
- Returns the three retained styles to the Alpha 24 panel-generation implementation; this is a scope rollback, not a claim that clothing now has independent tailored volume.
- Existing fabrics, colours, trim, opacity and saved-look support remain available. Saved looks referencing removed garment IDs fall back to Sports bra.

The current body assets remain cropped upper-torso models. The Clothing category therefore stays deliberately small until a proper garment construction approach can be validated visually.

## Version 0.2.0-alpha.24 — Historical 15-Style Clothing Experiment (Superseded)

This was an experimental catalogue at the time of Alpha 24. Alpha 27 supersedes it and removes twelve of the fifteen entries from the active application.

This single release consolidates the planned upper-body clothing expansion into one update, adapted to the current cropped torso model.

- Expands the Clothing category to fifteen sleeveless upper-torso styles: Sports bra, Crop top, Tank top, Crew-neck top, Scoop-neck top, V-neck blouse, Square-neck blouse, Button-front blouse, Wrap blouse, High-neck top, Knit sweater top, Hoodie-inspired pullover, Open jacket top, Blazer-style top and Formal draped top.
- Adds individual neckline curves, hem profiles, side coverage and small asymmetric shaping for the new silhouettes.
- Adds garment-specific surface construction details: neckline binding, plackets/buttons, wrap seams, knit neck/hem ribs, hoodie-style pocket/drawcord accents, jacket/blazer lapels and formal drape lines.
- Generates each clothing mesh only when that style is selected, then reuses it on subsequent switches. This avoids prebuilding the entire clothing catalogue for every model.
- Keeps all styles on the existing skinned torso surface. They are intentionally sleeveless and do not claim shoulder, sleeve, hood, collar-volume or lower-body geometry that the current model does not contain.
- Retains the existing 18-fabric library, colours, opacity controls, trim settings and saved-look category/garment IDs.

The blouse, sweater, hoodie-inspired, jacket and blazer options are torso-adapted interpretations with procedural surface tailoring details, not complete sewn garments with separate sleeves or three-dimensional fasteners. A future model with shoulders/arms would be required for true sleeve patterns.

## Version 0.2.0-alpha.23 — Textile Material Refinement

- Refines all eighteen existing fabrics without adding new catalogue options or external assets.
- Gives each material its own roughness, sheen, sheen-roughness, bump strength, texture scale and finish profile.
- Adds independent procedural height and roughness maps for the existing textile patterns.
- Gives cotton, satin, silk, velvet, lace, mesh, sheer, metallic, ribbed knit, glitter, denim, leather, chiffon, jersey, wool, organza, suede and embroidery distinct shader surface signatures.
- Uses directional filaments for satin/silk, pile for velvet, matte nap for suede, twill for denim, grain/pores for leather, brushed striations for metallic, loops for jersey/wool, and thread relief for lace/embroidery.
- Reduces the shared generic fabric grain, so material character is driven more by the selected fabric than by one common overlay.
- Generates no new models or external texture assets; all maps remain procedural and local.

## Version 0.2.0-alpha.22 — Garment Pattern Boundary Repair

- Replaces centroid-based whole-triangle selection with exact polygon clipping against the garment's curved neckline and lower hem.
- Interpolates positions, normals and up to four normalized skin influences at new boundary vertices, preventing jagged triangle spikes while retaining the source armature binding.
- Gives the sports-bra panel a more pronounced scoop neckline, higher side coverage, a defined elastic underband, and subtle front construction seams.
- Adds clean hem/neckline piping through the garment material shader and keeps separate coverage profiles for the sports bra, crop top and tank top.
- Actual browser/WebGL inspection on the four shipped GLBs is still required; upper-shoulder strap routing is limited by the current cropped torso model.

- Adds a separate Bras / Clothing category to Wardrobe Studio.
- Generates distinct sports-bra, fitted crop-top and tank-top coverage meshes from the selected model's skinned torso surface; the panels keep the source skin indices and weights so they follow the existing body rig.
- Hides the bra cup, tie and band meshes while Clothing is selected, and hides clothing panels while the Bra category is selected.
- Adds distinct lower hems, necklines and side coverage profiles, plus textile weave and hem detail for the new panels.
- Reduces the overly glossy response of Satin, Silk and Velvet and adds procedural weave textures for Cotton, Satin, Silk and Velvet.
- Clothing remains compatible with the existing fabric, colour, opacity, trim and saved-look controls.
- The current model assets contain only an upper-torso/bust surface. Full-length dresses, sleeves and lower-body garments require a larger rigged body asset and are intentionally not presented as finished options yet.

## Version 0.2.0-alpha.20 — Wardrobe Construction Corrections

- Replaces subtle whole-cup scaling with stronger UV-driven construction shaping: lower-cup padding, inward fullness, support lift, coverage and style-specific cup profiles.
- Corrects the cup axis mapping so vertical height and forward projection affect their intended axes.
- Preserves the cup hem and top attachment boundary during shaping, reducing visible edge distortion and strap separation.
- Tapers strap/band width deformation to zero at open ends so their attachment vertices remain fixed.
- Adds clearer selected-state, keyboard-focus and live status feedback for wardrobe option buttons.
- Keeps the limitation visible: all styles still use the supplied cup mesh; halter and racerback retain the asset's original strap route, and underwire remains a shader seam accent rather than a separate wire mesh.

## Version 0.2.0-alpha.19 — Wardrobe Engineering

- Adds five bra profiles: Push-up, Padded plunge, Underwire full cup, Wireless seamless, and T-shirt bra.
- Adds independent live cup controls for padding, lift/support and coverage, plus strap-width and band-width geometry controls.
- Adds a selectable underwire seam accent and custom trim colour, both rendered through the cup material shader.
- Expands the fabric catalogue from ten to eighteen finishes with Denim, Leather, Chiffon, Jersey knit, Wool knit, Organza, Suede, and Embroidery.
- Adds procedural textile patterns and adjustable opacity for translucent Sheer, Chiffon, and Organza fabrics.
- Keeps garment shape, fit, material, base colour, trim colour, and opacity independently configurable.
- Extends saved looks with the new wardrobe values while supplying defaults for older saved looks.

The current rigged assets contain cup, tie, and band garments only. Tops and dresses require new torso-covering garment meshes and fitting/collision work, so they are planned as the next garment-family milestone rather than represented by non-functional UI options.

## Version 0.2.0-alpha.18 — Portrait-First Themes & Stronger Voice Mix

- Removes the vertex-colour alpha channel from skin meshes while preserving their RGB shading; skin remains opaque even when an imported GLB carries RGBA vertex colours. Wardrobe fabrics retain their own opacity settings.
- Adds a separate transparent motion canvas between the scenery and 3D portrait, giving each theme its own animation language instead of a generic wallpaper effect.
- Animates falling snow, rising embers, drifting Valentine petals and sakura blossoms, coastal wave glints, cyberpunk light pulses and scan streaks, breathing aurora ribbons, desert heat shimmer and dust, and greenhouse sunbeams and pollen. The Studio gains slow softbox sweeps.
- Keeps motion and scenery weighted toward the edges where possible, leaving the portrait centre clear. Sakura at Dusk and the softened Valentine treatment remain visual references.
- Makes themes background-only: the camera, key/fill/rim lights, hemisphere light and environment intensity stay fixed when a theme changes.
- Keeps motion on a separate layer behind the model, throttles its 2D redraw to 30 fps, pauses it in hidden tabs, and respects the system reduced-motion preference. The lightweight instanced layer remains as a second depth cue.
- When optional 18+ voice cues are enabled, ordinary contact and movement Foley is reduced to 52%; active voice playback ducks it to about 22%, with smooth restoration afterward.
- Makes the opacity guarantees explicit in the Studio shader materials and refreshes the affected module cache URLs.

## Version 0.2.0-alpha.17 — Opaque Portraits, Subdued Themes & Voice Ducking

- Fixes the shared edge-vignette shader so it shades model RGB only and never fades material alpha. Opaque skin remains fully opaque; intentionally transparent wardrobe fabrics retain their own opacity.
- Explicitly configures skin materials as opaque with depth writing enabled.
- Reworks Glasshouse and Sakura scenery so structural lines, foliage and blossoms remain in the outer background margins.
- Softens the Aurora ribbons and adds a subtle central background veil and stronger edge vignette to preserve a clear portrait centre.
- Reduces animated atmosphere from 34 to 10 small, low-opacity details per theme; particles use depth testing and normal blending.
- Neutralizes key, fill, rim and ambient light colours across all themes, preserving the selected complexion and fabric colour.
- Routes audio through master, contact, Foley and voice buses. Enabling optional voice cues gently lowers background Foley; active voice playback ducks it further and restores it smoothly afterward.
- Aligns shared stage.js, input.js, physics.js, and look.js module URLs across the runtime to prevent duplicate stateful module instances.

## Version 0.2.0-alpha.16 — High-Fidelity Theme Environments

- Rebuilds all six original environment themes with layered, high-resolution procedural scenery rather than relying on a colour gradient alone.
- Adds four new environments: Aurora Borealis, Sakura at Dusk, Desert Dusk, and Glasshouse.
- Adds a dedicated browser-generated backdrop canvas with environment-specific landscapes, architecture, foliage, lighting cues, and fine background detail.
- Adds a lightweight animated camera-space atmosphere layer with theme-specific snow, embers, petals, sparks, neon glints, stars, dust, or pollen.
- Rebalances stage lighting around a neutral key and restrained colour accents to preserve model/material fidelity instead of tinting the entire subject.
- Keeps environment rendering separate from the model material pipeline and existing Studio shader modes.
- Generates all scenery locally at runtime. No remote texture dependencies, Blender work, GLB changes, or model regeneration.

## Version 0.2.0-alpha.13 — Fixed-Step Soft-Body Physics

- Replaces frame-dependent substep sizing with a fixed 240 Hz simulation accumulator and a bounded catch-up budget.
- Keeps physics time independent from render-frame duration and passes actual elapsed frame time to the solver.
- Adds per-model/runtime mass scaling for pointer impulses and asymmetric contact response.
- Makes contact force unilateral: the contact damper can reduce repulsion while separating, but cannot pull the two masses together.
- Adds inverse-mass positional correction and removes only closing normal velocity at the compression limit.
- Adds explicit travel and velocity constraints that remove outward velocity at the boundary, reducing clamp jitter and accumulated energy.
- Adds progressive spring stiffening under larger displacement, speed/drive bounds, safe separation handling, and simulation diagnostics.
- Preserves the existing five-bone rig, GLB assets, visual deformation path, boink/jiggle events, and audio integration. No Blender or model re-export is required.

## Version 0.2.0-alpha.10 — Natural Surface Foley

- Replaces cartoon-like Rubber/Jelly/Liquid/Metallic sound characters and pitched wobble tones with damped, non-tonal Foley fallbacks for soft contact, body movement and surface friction.
- Renames the live sound events around the audible result: contact, movement and friction, while retaining physics-driven triggers.
- Adds three separate local Foley clip banks with preview controls. Loaded recordings replace the corresponding synthesized fallback and remain in tab memory only.
- Keeps optional 18+ voice cues in their separate sustained and short-accent banks, gated by 18+ Details and the independent opt-in.

## Version 0.2.0-alpha.9 — Split Voice Cue Banks

- Separates optional 18+ voice clips into longer sustained cues and short impact accents.
- Routes moderate jiggle events to the sustained bank and stronger events to the short-accent bank, with separate cooldowns.
- Adds independent preview controls and allows up to four local clips per bank (12 MB each).
- Keeps voice cues gated by 18+ Details and the separate opt-in switch; files are decoded in memory only, never uploaded or persisted.
- Recording files are not bundled; users load audio they created or are licensed to use.

## Version 0.2.0-alpha.8 — Sound Design & Audio Feedback

- Replaces the single procedural boink with selectable Rubber, Jelly, Liquid, Metallic and Soft sound characters.
- Adds event-driven impact, jiggle/wobble and model-drag texture cues, with independent master, physics and material volume controls.
- Adds Sound Studio previews and persistent local audio preferences; the app remains muted until the user enables sound.
- Adds an independent optional 18+ voice-cue switch, gated by 18+ Details and disabled by default.
- Supports up to eight user-selected audio clips (12 MB each), decoded in the browser tab only; files are not uploaded or persisted and must be selected again after reload.

## Version 0.2.0-alpha.7 — Diversity & Customisation

- Adds ten live shape profiles: Balanced, Compact, Broad, Rounded, Shallow, Projected, Close-set, Wide-set, Taller Profile, and Soft / Low.
- Expands complexion choices to seventeen presets with undertone labels and adds a custom skin-colour picker.
- Adds Vertical Profile and subtle Asymmetry controls, expands the runtime adjustment range, and separates fullness from vertical scaling.
- Saves custom skin colours in local saved-look snapshots.
- Shows the current alpha version in the app header and Privacy dialog.
- The shape profiles are runtime rig presets over the four existing GLB models; they are not represented as newly sculpted body assets.

## Version 0.2.0-alpha.6 — Adult Wardrobe Option & Expanded Visual Modes

- Adds a **No Bra · 18+** wardrobe option, shown only while the optional 18+ body asset is enabled.
- Selecting it hides the cup, tie, and band garment meshes; turning 18+ Details Off automatically restores the default Triangle outfit.
- Saved looks preserve the adult-detail switch and wardrobe selection, while older saved looks remain compatible.
- Adds eight visual shader modes: Pearlescent, Aurora, Molten, Frost, Hologram, Neon Pulse, Porcelain, and Carbon Weave.
- The visual modes operate on the currently loaded model, including the optional 18+ body asset; wardrobe and visual appearance remain independent.
- Standard Mode remains the default and its original assets are unchanged.

## Version 0.2.0-alpha.6.3 — Remove Baked Bikini Contact Imprints

- The original body generator bakes bikini cup/cord contact shading into the skin COLOR_0 attribute.
- The 18+ builder now regenerates COLOR_0 using natural body-fold occlusion only, excluding bikini-contact shade.
- Blender Z-up sculpt deltas are converted correctly to glTF Y-up before they are applied.
- Standard GLBs and all non-body GLB data remain untouched.

## Version 0.2.0-alpha.6.2 — Remove No-Bra Garment Shadow Imprints

- No Bra now disables shadow casting on hidden cup, band, and tie meshes.
- Wardrobe and model changes invalidate the renderer shadow map so stale garment shadows are removed.
- Standard outfits retain their normal garment shadows.

## Version 0.2.0-alpha.6.1 — Prevent Accidental Skin Paint Imprints

- Changes the 18+ surface builder to transfer geometry only.
- Keeps the original body `COLOR_0` vertex colours unchanged in all four 18+ GLBs.
- Ignores Vertex Paint marks from the Blender authoring file, preventing stray brush strokes from being baked into the skin.
- Reuses the existing saved authoring `.blend`; no additional modelling or Blender session is required for the rebuild.
- Standard model assets remain untouched.

## Wardrobe & Theme Studio

- Twelve garment silhouette profiles: Triangle, Balconette, Plunge, Full coverage, Bandeau, Sports, Bralette, Sweetheart, Longline, Halter, Racerback, and Demi cup.
- Thirty-two named fabric colours plus a custom colour picker.
- Ten fabric finishes: Cotton, Satin, Silk, Velvet, Lace, Mesh, Sheer/transparent, Metallic, Ribbed knit, and Glitter.
- Adjustable sheer-fabric opacity with a visible fine-weave pattern, clearer garment trim and improved translucency defaults.
- Ten independent environment themes: Default Studio, Christmas Wonderland, Halloween, Valentine, Summer Escape, Cyberpunk, Aurora Borealis, Sakura at Dusk, Desert Dusk, and Glasshouse.
- Christmas remains available with snow, fur trim, and the animated bell.
- Saved looks support save, load, duplicate, and delete. Each saved look includes model, complexion, wardrobe, theme and geometry settings.
- Saved looks remain in local browser storage; there are no accounts or cloud uploads.

Garment styles use repeatable geometry profiles applied to the existing rigged cup meshes. Fabrics, colours, themes, lighting and geometry are independent settings.

## Project structure

- `site/` — browser application and static assets
- `site/js/` — Three.js scene, physics, input, rendering, audio, UI, wardrobe, themes and age gate
- `site/data/models.json` — browser-readable model and appearance catalogue
- `site/models/` — distinct rigged GLB assets
- `model/booblab/presets.py` — canonical model and appearance definitions
- `model/booboink/` — procedural signed-distance-field body, clothing, appearance and rig modules
- `model/build.py` — Blender model-library build command
- `model/tools/` — optional surface authoring template, GLB surface-delta builder, and Windows build/push helper
- `serve.py` — optional HTTPS development server

## Documentation

- [Physics engine architecture and verification](docs/PHYSICS_ENGINE.md)
- [Model generation](docs/BUILD_MODELS.md)
- [Wardrobe, fabrics, themes and saved looks](docs/WARDROBE_THEMES.md)
- [Age and consent acknowledgement](docs/AGE_GATE.md)
- [Optional 18+ surface variants](docs/18PLUS_DETAILS.md)
- [Version 0.2 roadmap](docs/VERSION_0.2.md)

## Attribution and licensing

BoobLab is derived from **Booboink** by **SlimeCodex**.

The original Booboink project is licensed under the MIT License. Its copyright and license notice are retained in `LICENSE`. The bundled Three.js distribution retains its own MIT license in `site/vendor/three/LICENSE`. Preserve these notices in redistributed copies and clearly document substantial modifications.

Original project: https://github.com/SlimeCodex/Booboink

## Development status

BoobLab 0.2.0-alpha.34 is the final planned feature update and remains an alpha release candidate. The Studio saved-look lifecycle now supports editing and portable JSON backup/restore, and CI can generate a checked static web bundle. The original Booboink and bundled Three.js licence notices remain in the distribution. Before a stable public release, the target-device browser/WebGL matrix must be completed, the project owner must confirm rights for all listed project-supplied voice clips, and age-assurance, privacy and distribution requirements must be reviewed for each intended platform and jurisdiction. The age gate is user self-attestation, not formal age or identity verification. Standard Mode remains the default and optional details remain Off by default.
