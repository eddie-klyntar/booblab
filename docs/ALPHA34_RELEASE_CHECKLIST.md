# Alpha 34 — Studio workflow and release checklist (historical)

**Development baseline:** `0.2.0-alpha.34`  
**Status:** Historical final-alpha implementation record. Release 1 is now the current product label; the manual browser/WebGL, voice-clip rights, age-assurance and distribution checks below remain open until the project owner verifies and records them.

Alpha 34 closes the planned Studio workflow work and prepares a repeatable static web distribution. It does not add catalogue, rendering, wardrobe, physics or interface-design scope.

## Studio saved-look workflow

- [x] Create a new saved look from the current complete Studio state.
- [x] Load a saved look and keep the Studio panel open when restoration fails.
- [x] Update the selected saved look from the current state.
- [x] Rename, duplicate and delete a selected saved look.
- [x] Export all saved looks as a versioned JSON file.
- [x] Import versioned JSON exports and the original local-storage array format.
- [x] Bound the library to 40 records and reject malformed/unsupported imports.
- [x] Normalize IDs, names and snapshot structure without changing the existing booblab.savedLooks.v1 storage key.
- [x] Fall back from persistent local storage to tab storage and then memory; the UI explains the resulting retention level.

The saved-look snapshot includes the selected model, complexion/custom appearance, shape geometry, wardrobe configuration, theme and optional 18+ detail state. Restored geometry and wardrobe values continue to pass through the Alpha 33 runtime normalizers.

## Automated validation

- [x] Python model, asset, GLB, wardrobe and release-contract tests.
- [x] Node runtime tests for geometry/wardrobe normalization and saved-look import/export compatibility.
- [x] JavaScript module syntax validation.
- [x] Static-site package validation: import-map targets, eight-model catalogue, every referenced model asset, version consistency and ZIP integrity.
- [x] GitHub Actions uploads a versioned web bundle as a build artifact; it does not publish a GitHub Release or deploy the site automatically.

## Reproducible web package

From the repository root:

    py tools/package_release.py

The script creates dist/booblab-0.2.0-alpha.34-web.zip. The ZIP contains the static application at its root, all locally bundled app assets, README.md, LICENSE, and the required age-gate, optional-detail and audio-credit notices. There is no separate transpilation or compilation step for this static application.

For local browser testing:

    py -m http.server 8000 --bind 127.0.0.1 --directory site

Open http://127.0.0.1:8000/. Use py serve.py when HTTPS is needed for device-motion testing on a trusted local network.

## Manual release acceptance — still required on target devices

CI cannot prove that a particular GPU compiles every WebGL shader or that every browser/device interaction is visually correct. Before a stable public release, run and record the following on the actual target devices:

- [ ] Chrome/Edge desktop: all eight standard models and optional variants; model switching; every shape, appearance, wardrobe, fabric and theme selector.
- [ ] Firefox desktop: app startup, model switching, all 25 visual modes, saved-look create/update/rename/duplicate/export/import/load/delete.
- [ ] Android Chrome: Signature and Classic layouts at phone and tablet widths; touch/drag; modal scrolling; import/export file picker; storage fallback messaging.
- [ ] iOS Safari, where supported: startup, WebGL rendering, touch controls and JSON file import/export.
- [ ] WebGL shader compile checks for all 25 modes on the target GPU; theme transitions and seasonal effects.
- [ ] Refresh and reopen checks: saved looks, interface preference, Stats session recovery and age-gate acknowledgement.
- [ ] Confirm no missing assets, duplicate stateful module instances, unresolved console errors or failed local/hosted startup paths.

## Attribution, licences and distribution gates

- [x] Preserve the upstream Booboink MIT copyright and licence notice in LICENSE.
- [x] Preserve the bundled Three.js MIT notice in site/vendor/three/LICENSE.
- [x] Retain the documented CC0 and CC BY 4.0 audio attributions in docs/AUDIO_CREDITS.md and the in-app credits page.
- [ ] Before public or commercial redistribution, the project owner must confirm that all project-supplied voice clips listed in docs/AUDIO_CREDITS.md is original or otherwise authorised for redistribution and the intended commercial use. The repository documentation records the source but cannot establish ownership or permission.
- [ ] Review age-assurance, adult-content, privacy and distribution requirements for each intended jurisdiction/platform. The in-app gate is user self-attestation, not formal identity or age verification.

## Feature freeze

After the manual matrix and rights/distribution gates are recorded as accepted, freeze features. Only verified release-blocking correctness, compatibility or security fixes should be considered after that point. Do not add models, shader modes, themes, wardrobe styles, experimental materials, physics rewrites or another interface redesign.
