# BoobLab — Development & Release History

**Current product release:** Release 1  
**Final pre-release development build:** `0.2.0-alpha.34` — Alpha 34, Studio Workflows and Release Preparation  
**Development lineage:** Alpha 31 → Alpha 32 → Alpha 33 → Alpha 34 → Release 1

## Release 1

Release 1 is the first numbered product release. It brings the completed Alpha 31–34 roadmap together under one current product identity. The original `0.2.0-alpha.34` identifier remains the final pre-release development baseline and is preserved here, in the app's About page, and in the Alpha 34 checklist for provenance.

- Establishes BoobLab Release 1 as the live application and web-bundle label.
- Preserves the Alpha 31–34 milestone notes below as the development record.
- Carries forward target-device browser/WebGL verification and audio-rights confirmation as owner-side distribution checks; the Release 1 label does not imply those checks were performed by CI.

## Alpha 34 — Studio Workflows and Release Preparation

- Completes saved-look management with create, load, update, rename, duplicate, delete, JSON export and import.
- Adds a versioned interchange format while retaining compatibility with the original local-storage array format and preserving the existing storage key.
- Rejects malformed or unsupported imports, bounds the library to 40 looks, and reports whether browser storage is device-, tab- or memory-only.
- Makes restore failure explicit so the Studio stays open instead of closing after an unsuccessful model load.
- Adds runtime tests for saved-look data contracts and a reproducible static-site release package.
- Adds release checks for import-map targets, all eight model assets, documentation/version alignment and ZIP integrity.
- Adds a GitHub Actions release-candidate web-bundle artifact; no automatic public release or deployment occurs.
- Records the target-device WebGL/browser matrix and outstanding owner confirmation for project-supplied voice-clip rights.

## Implemented in alpha.33

- Validates the eight-model/25-appearance catalogue before application startup, including schema, unique IDs, safe base/adult GLB paths, supported generator geometry, finite physics profiles and complexion values.
- Normalizes saved geometry values to runtime limits and safely handles malformed or obsolete wardrobe settings.
- Enforces the adult-only No Bra restriction during saved-look restore and blocks the option from leaking into the Clothing category.
- Adds automated tests for all sixteen standard/adult GLBs, their GLB structure, five-bone rig, skinned mesh contracts, accessor bounds and paired topology.
- Checks model/appearance catalogue parity with Blender source, all eighteen shape profiles, wardrobe/fabric/clothing catalogues and procedural texture mappings.
- Adds GitHub Actions regression CI for Python contracts/asset validation, Node runtime normalizer tests and JavaScript syntax validation.
- Fixes the Embroidery fabric pattern identifier.

## Implemented in alpha.32

- Applies each theme's authored key, fill, rim, hemisphere and environment-intensity profile to the actual stage.
- Adds restrained theme-accent response to fill and rim lighting while keeping a neutral key-light anchor for skin tones.
- Refines procedural skin undertones, roughness, specular response and pore-scale height detail.
- Makes fabric IOR/specular response respond to roughness, sheen and metalness.
- Corrects sRGB and mip-filter handling on the procedural Studio reflection map.
- Unifies Christmas accessory and snow effects with the active input, physics, materials and Stage modules.

## Implemented in alpha.31

- Introduces BoobLab Signature as a distinct studio control-deck layout with a left Workspace rail, separate status/instrument trays, compact right-edge utilities and responsive mobile navigation.
- Preserves the original toolbar as a selectable Classic interface; both layouts use the same scene, model, simulation, wardrobe, themes and statistics state.
- Expands the visual-mode library from 17 to 25: Clay, Surface Normals, Depth Map, Curvature, Silhouette, Motion Field, Contours and Cinematic.
- Separates the original 17-mode shader family from the eight diagnostic shaders to reduce cross-mode compile failures.
- Refines the new visual modes with richer materials, depth and curvature palettes, rim lighting, animated flow ribbons and warped terrain-style topographic contours.
- Expands the environment library from 10 to 15 with Rainy Window, Midnight Gallery, Golden Hour Loft, Autumn Conservatory and Deep Ocean.
- Adds dedicated procedural scenery, per-theme lighting and restrained motion for the five new environments.
- Preserves the selected rendering mode when switching models or toggling optional details, and restores Studio materials if a graphics driver rejects a shader.
- Refines the responsive HUD and model-first layout behaviour.

## Implemented in alpha.30

- Adds local-only persistent session analytics under a release-independent storage key/schema; the active tab session resumes after hard refreshes and app updates.
- Tracks session duration, interaction and drag counts, pointer travel, boinks by impact class/source, jiggles, sensor events and model/visual/appearance/wardrobe/shape/theme changes.
- Adds fixed-step physics diagnostics: solver steps, dropped simulation time, active motion time, oscillation events, peak displacement, velocity, compression and motion energy.
- Adds render diagnostics: average/minimum/peak FPS, frame times, slow/stutter frames, draw calls, triangle counts, WebGL resource counts, canvas resolution, pixel ratio, quality transitions and context losses.
- Adds a Stats dashboard, activity/performance graphs, model/mode usage, a 60-session local history, JSON/CSV export, session reset, history deletion and complete local-data reset.
- Keeps analytics on-device; no session or motion telemetry is sent to the site server.
- Aligns HUD, input, physics and mode imports so telemetry and quality controls use the same simulator instances.

## Implemented in alpha.29

- Normalizes absolute cup shaping offsets against each cup's authored dimensions, keeping bra padding, lift, coverage and support details proportionate across the model library.
- Corrects Deep Frame and Tall Frame root-axis assignments in standard and optional 18+ GLBs, catalogue metadata and Blender presets. Deep Frame scales forward depth (Z); Tall Frame scales vertical height (Y).
- Raises the Thermal sensor width from 320 to 960 pixels and the thermal source map from 256 to 512 pixels.
- Reduces excess grain/mottling in Thermal and X-ray while preserving their visual palettes and motion/contact response.
- Expands the film source map to 1024 and touch-heat buffer to 256 pixels.
- Aligns Heat, Look, Modes and the application to one cached Stage renderer instance.

## Implemented in alpha.28

- Expands the model gallery from four to eight distinct rigged GLB frame variants: Classic, Petite, Fuller, Wide-set, Narrow Frame, Broad Frame, Deep Frame and Tall Frame.
- Adds four matching optional 18+ variants; the authored surface transfer workflow now supports all eight model IDs.
- Adds reproducible `modelScale` metadata to the generator presets and applies it to the rig root when Blender exports each model.
- Expands the live shape profile library from ten to eighteen options.
- Expands the complexion and undertone palette from seventeen to twenty-five presets, retaining custom colour and keeping appearance independent of geometry.
- Keeps model labels descriptive of frame geometry; the cropped upper-torso assets do not support meaningful ethnicity classification.

## Implemented in alpha.27

- Restores the original Clothing catalogue: Sports bra, Crop top and Tank top.
- Removes twelve experimental garment styles that did not produce convincing results on the cropped torso models.
- Reverts the Alpha 25–26 raised-shell and physical-detail experiments after browser screenshots showed fragmented artifacts.
- Restores the Alpha 24 panel-generation code for the three retained styles. No claim is made that these are independent, fully tailored 3D garments.
- Keeps the eighteen fabric finishes, colours, opacity controls, trim and saved-look workflow.
- Saved looks using removed style IDs fall back to the default Sports bra.

## Historical: alpha.24 — Fifteen-Style Clothing Experiment (Superseded)

Alpha 24 temporarily expanded Clothing to fifteen torso-only options. Alpha 27 removes twelve of those options after visual testing showed that the procedural styles were not working convincingly on the available model geometry.

## Implemented in alpha.23

- Refines the existing eighteen textile presets without adding new choices, models or external assets.
- Adds separate material profiles for roughness, sheen, sheen roughness, metalness, clearcoat, bump strength and texture scale.
- Generates independent procedural height and roughness maps from the existing local pattern generator.
- Adds fabric-specific shader detail for cotton cross-weave, satin filament direction, silk filaments, velvet pile, lace thread, mesh grid, sheer weave, brushed metallic, ribbing, glitter particles, denim twill, leather grain, chiffon threads, jersey loops, wool fibres, organza cross-weave, suede nap and embroidery relief.
- Reduces the shared generic grain overlay and replaces the pink-tinted generic sheen with a neutral base response.
- Keeps the same catalogue, wardrobe controls and local-only procedural asset workflow.

## Implemented in alpha.22

- Replaces centroid-based triangle inclusion with polygon clipping against the curved neckline and lower hem, creating exact garment boundaries rather than jagged source-triangle edges.
- Interpolates position, normal and four-influence skin data on new vertices; normalizes the blended weights so clipped panels retain the model's rig binding.
- Gives the sports-bra panel a higher scoop neckline at the centre, higher side coverage and a more deliberate underbust support band.
- Adds subtle centre/side construction seams, elastic underband detailing and clean hem piping in the fabric shader.
- Keeps crop-top and tank-top silhouettes on separate coverage profiles.
- The current cropped torso does not include shoulders, so full shoulder straps and racerback routing remain limited by the model asset. Actual browser/WebGL fit testing on the shipped GLBs remains necessary.

## Implemented in alpha.21

- Adds separate Bras and Clothing categories in Wardrobe Studio.
- Generates three independent runtime clothing meshes from the loaded skinned torso mesh: a high-coverage sports-bra panel, fitted crop top and sleeveless tank top.
- Each generated panel is a real surface mesh offset from the body and retains its source skin-index/skin-weight attributes and skeleton binding, so it follows the existing rig.
- Hides bra cups, ties and bands in Clothing mode and hides clothing panels in Bras mode.
- Gives the three clothing options different lower coverage, neckline and side-profile settings.
- Adds subtle woven textile and hem detail to clothing panels, and tones down excessive Satin/Silk/Velvet gloss while adding procedural weave patterns.
- Reuses the existing independent colour, fabric, opacity, trim and saved-look settings.
- Full-length dresses, sleeves and lower-body garments remain out of scope until the model library has a larger torso/hip/limb mesh; the current assets are upper-torso models only.

## Implemented in alpha.20

- Replaces the previous subtle scale-only wardrobe changes with UV-driven cup shaping for lower padding, inner fullness, outer support, lift and coverage.
- Uses the glTF coordinate convention consistently: Y for vertical cup height and Z for forward depth/projection.
- Keeps the cup top attachment boundary and lower hem stable while shaping the interior surface, reducing detached straps and ragged edges.
- Tapers strap and band width adjustments toward open ends so the connection points do not move.
- Adds clear pressed, focus and live selection feedback to wardrobe controls.
- The styles remain procedural profiles over the supplied cup mesh, not separate sculpted garment assets. Halter and racerback retain the original strap route, and underwire remains a shader seam accent rather than a physical wire mesh.

## Implemented in alpha.19

- Adds five bra constructions: Push-up, Padded plunge, Underwire full cup, Wireless seamless, and T-shirt bra.
- Adds independent cup padding, lift/support and coverage adjustments, plus separate strap and band width controls.
- Applies fit controls as deterministic mesh deformations from each cup's original geometry; repeated adjustments do not accumulate.
- Adds an underwire-style lower seam accent and a live custom trim-colour shader value.
- Expands the fabric library to eighteen with Denim, Leather, Chiffon, Jersey knit, Wool knit, Organza, Suede, and Embroidery.
- Adds procedural textile textures and uses the adjustable opacity control for all translucent fabric presets.
- Extends saved wardrobe snapshots with fit and trim settings; older saved looks receive compatible defaults.
- Refreshes cache-busted wardrobe, material and application entry points.

## Implemented in alpha.18

- Strips the vertex-colour alpha channel from skin-only meshes while retaining their RGB appearance data; garment transparency remains wardrobe-controlled.
- Adds a dedicated transparent motion canvas between the static scenery and the 3D portrait so themes feel like environments rather than static backdrop cards.
- Gives the ten themes distinct motion: falling snow, rising embers, drifting rose petals and sakura blossoms, moving coastal glints and wave lines, pulsing neon and scan streaks, undulating aurora ribbons, desert dust and heat shimmer, greenhouse pollen and drifting sunbeams, and slow studio softbox sweeps.
- Keeps motion concentrated around the edges and low-contrast behind the portrait; the model's materials, camera framing and fixed neutral stage lights remain untouched.
- Throttles the 2D motion layer to 30 fps, pauses it in hidden tabs, and respects prefers-reduced-motion; retains the instanced 3D particles for subtle depth.
- Lowers contact and movement Foley to 52% when optional 18+ voice cues are armed and to about 22% while a voice clip is playing, then restores smoothly.
- Explicitly configures Studio visual-mode materials as opaque and refreshes cache-busted module URLs.

## Implemented in alpha.17

- Changed the shared edge vignette to shade RGB without reducing alpha, keeping opaque model skin opaque while preserving wardrobe-controlled fabric transparency.
- Explicitly marks skin materials opaque and depth-writing.
- Moves Glasshouse structures and foliage and Sakura blossoms into the outer background margins; softens the Aurora ribbons.
- Adds a restrained central background veil and reduces decorative atmosphere to ten small, low-opacity, depth-tested sprites.
- Uses neutral stage light colours across all themes to preserve complexion and material appearance.
- Adds master, physics, Foley and voice audio buses with smooth voice-triggered Foley ducking.
- Aligns shared stage, input, physics and look module URLs to ensure a single runtime instance for stateful systems.

## Implemented in alpha.16

- Rebuilt the six original environment themes with detailed procedural scenery and dedicated atmosphere.
- Added Aurora Borealis, Sakura at Dusk, Desert Dusk, and Glasshouse, bringing the library to ten themes.
- Added a high-resolution browser-generated backdrop canvas and a lightweight instanced particle layer.
- Rebalanced key, fill, rim and ambient lighting to preserve neutral model/material rendering.
- Kept themes independent from Studio shader modes, model assets, rigging and wardrobe materials.
- Generated all scenery locally; no external image dependencies, Blender work or GLB regeneration is required.

## Implemented in alpha.1

- Preserve the original Booboink geometry as the Classic reference model.
- Add the model gallery and switching workflow.
- Add independent complexion presets.
- Reset rig, seasonal meshes, snow-surface references, and Studio-mode references during model switching.

## Implemented in alpha.2

- Four distinct rigged GLB assets: Classic, Petite, Fuller, and Wide-set.
- Geometry presets with independent size, width, projection, vertical, spacing, fullness, and shape-family parameters.
- Live browser fine-tuning controls.
- Per-model spring frequency, damping, and contact-radius profiles.
- Canonical Python presets shared by the Blender generator and browser catalogue output.
- A multi-preset Blender build command.

## Implemented in alpha.3

- Twelve garment silhouette profiles.
- Thirty-two named garment colours plus a custom colour picker.
- Ten fabric and material finishes, including adjustable sheer/transparent fabric.
- Independent fabric, colour, garment and theme selection.
- Six environment themes: Default Studio, Christmas, Halloween, Valentine, Summer and Cyberpunk.
- Dynamic stage lighting and theme backgrounds.
- Retained Christmas snow, fur trim and animated bell as a selectable theme.
- Local saved looks with save, load, duplicate and delete operations.

## Implemented in alpha.3.1

- Improved sheer textile visibility with a procedural weave, revised default opacity and clearer garment trim.
- Removed the support/donation shortcut.
- Grouped the primary controls in a responsive toolbar.

## Implemented in alpha.3.2

- Added an 18+ self-attestation gate before loading the 3D runtime.
- Required separate opt-in and model/asset permission acknowledgements.
- Kept Standard Mode as the default presentation.
- Made background controls inert and trapped keyboard focus while the gate is active.
- Stored acknowledgement flags and a timestamp locally; no date of birth or identity document is collected.
- Added a reset control in the Privacy dialog.
- Documented that self-attestation is not formal age or identity verification.

## Implemented in alpha.5 and alpha.6

- Integrated user-authored 18+ surface variants across four rig-compatible models.
- Added an adult-only No Bra wardrobe option and eight additional visual shader modes.
- Added a geometry-only surface rebuild that ignores Vertex Paint edits and preserves original skin colour attributes.

## Implemented in alpha.6.1

- Prevented accidental Vertex Paint strokes from being transferred to the 18+ skin assets.
- Preserved original body vertex-colour data and Standard Mode assets.
- Reused the saved Blender authoring file for asset regeneration without another manual sculpting session.

## Implemented in alpha.6.3

- Recomputed the 18+ body's COLOR_0 mask from natural body-fold occlusion only.
- Removed baked bikini cup/cord contact shading from the no-bra skin asset.
- Converted Blender Z-up sculpt deltas correctly to glTF Y-up coordinates.
- Regenerated all four 18+ GLBs while preserving garment meshes, materials, rig and skin weights.

## Implemented in alpha.7

- Added ten selectable runtime shape profiles over the four existing rigged GLB assets.
- Expanded the appearance catalogue to seventeen complexion/undertone presets and added a custom skin-colour picker.
- Added vertical-profile and subtle asymmetry controls, expanded the proportional adjustment range, and separated fullness from vertical scaling.
- Persisted custom skin-colour values in saved-look snapshots.
- Added a visible version chip in the app header and updated the Privacy dialog version.

The ten shape profiles are rig-level adjustments applied to the selected asset. They are not ten newly generated or independently sculpted GLB models. Model asset diversity remains the four distinct rigged GLBs until a separate Blender asset-generation milestone.

## Implemented in alpha.10

- Replaced toy-like pitched Rubber/Jelly/Liquid/Metallic sounds with softer, damped, noise-based Foley fallbacks.
- Split effects into soft contact, body movement and surface friction.
- Added three independent local Foley recording banks with preview controls; selected recordings replace the fallback for their event.
- Kept the optional 18+ sustained and short-accent voice banks separate.

## Implemented in alpha.9

- Split optional 18+ audio into sustained clips and short impact accents.
- Routed moderate jiggle events to sustained clips and stronger events to short accents, using independent cooldowns.
- Added separate local file inputs and preview controls for each audio bank.
- Kept clips in browser memory only; no upload or persistence, with up to four files per bank.

## Implemented in alpha.8

- Added procedural Rubber, Jelly, Liquid, Metallic and Soft sound characters.
- Connected impact, jiggle and drag sound effects to the live physics/input events.
- Added Sound Studio controls for master, physics, material and voice volumes, sound-character selection, and preview buttons.
- Added persistent local sound preferences; audio remains muted until explicitly enabled.
- Added an independent 18+ voice-cue option, gated by 18+ Details and disabled by default. It plays only user-selected audio clips, which are decoded locally and are not uploaded or persisted.

## Architecture

- `site/js/age-gate.js`: first-run age, opt-in and asset-rights acknowledgement.
- `site/js/wardrobe.js`: garment profiles, fabrics, colours, material pattern maps and saved-look UI.
- `site/js/themes.js`: ten-theme catalogue and picker.
- `site/js/themeEnvironment.js`: procedural backdrops and animated atmosphere.
- `site/js/stage.js`: theme lighting and environment integration.
- `site/js/look.js`: skin and fabric material pipeline.
- `site/js/main.js`: model, wardrobe and theme lifecycle.
- `site/index.html`: app shell, acknowledgement gate and user interface.

## Acceptance checks

- The gate is visible by default when no valid local acknowledgement exists.
- The 3D runtime does not load until all three acknowledgement checks are complete.
- The rest of the interface is inert while the gate is open.
- Keyboard focus cannot tab behind the gate; Escape does not dismiss it.
- A valid acknowledgement is stored locally and accepted on a later visit.
- The Privacy reset control clears the acknowledgement and reloads the gate.
- If persistent storage is blocked, session storage is used when available.
- Standard Mode remains the default presentation.
- The gate clearly states that it is self-attestation, not formal age verification.
- All ten themes switch without changing the selected model, wardrobe or model material pipeline.
- Opaque model skin remains opaque at the frame edges; wardrobe transparency remains material-controlled.
- Optional voice playback automatically ducks the normal Foley bed.
- Theme atmosphere remains behind the model and uses instanced rendering.
- Existing models, wardrobe, physics, audio and interactions continue to work after entry.

## Not in 0.2

- Formal identity or age verification.
- Cloud accounts, cloud saves or community sharing.
- User-uploaded models or user-authored garment meshes.
- Explicit anatomy assets or reveal mode.
- Replacing the spring physics engine wholesale.
- Replacing Three.js or the Blender pipeline.

## Validation status

Repository-side JavaScript syntax and control wiring are checked. Browser testing is still needed for the first-run gate, persisted acknowledgement, reset flow, and normal app startup after acceptance.
