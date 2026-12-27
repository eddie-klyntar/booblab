# Pre-Alpha 34 — Accepted Baseline and Handoff

## Accepted baseline

- Current application version: `0.2.0-alpha.33`.
- Baseline branch: `main`.
- Baseline commit: `d264cafb6e879fadd62fa12e0a0f05ab5ac829c9`.
- Alpha 31 (diagnostic visual modes and Signature UI), Alpha 32 (materials/skin/theme lighting), and Alpha 33 (model/wardrobe regression protection) are merged.
- Historical Alpha 31 PR snapshots remain preserved at `archive/alpha31-pr7-original-diagnostic-fix` and `archive/alpha31-pr8-original-visual-polish`.
- The main-branch Model and Wardrobe Regression workflow passed after Alpha 33 merge.

## Purpose of this preflight update

This update does not start Alpha 34. It aligns the user-facing README and version history to the actual Alpha 33 state, fixes the stale Theme import-map alias, and adds a CI check for shared-module identity and release-version documentation consistency.

## Alpha 34 — final planned update

Alpha 34 is the final Studio workflow and release-preparation pass. Its agreed scope is:

1. Finish the remaining Studio workflows and make their create/edit/save/restore paths coherent.
2. Complete and validate the intended presets and saved-configuration workflows.
3. Finish release preparation: version/documentation consistency, attribution and licensing review, deployment/build checks, and a clear release checklist.
4. Run the complete regression and manual browser/WebGL matrix, resolve release-blocking defects, then enter the feature freeze (no new features after acceptance).

## Freeze boundaries

- Do not expand the model catalogue or add new geometry systems.
- Do not add more shader modes, environment themes, wardrobe styles or experimental material systems.
- Do not rewrite the physics engine or rework the completed Signature/Classic interfaces.
- Only make compatibility or correctness fixes outside the planned Studio/release scope when a verified release blocker requires them.

## Release acceptance

- GitHub Actions regression workflow is green on the final release candidate.
- All eight models and their optional variants load; model switching preserves rig, material and wardrobe state.
- All eighteen shape profiles, wardrobe categories, fabric finishes, colours and preset workflows are usable.
- Saved configurations survive refresh and restore safely, including legacy or invalid values.
- All twenty-five visual modes compile on the target GPU; theme transitions and seasonal effects remain stable.
- Signature and Classic layouts both work at desktop and mobile widths.
- No unresolved console errors, missing assets, duplicate stateful module instances or broken local/server startup paths.
- Release notes, version labels, attribution/licence notices and distribution artefacts are reviewed.

**Status:** Alpha 34 is not started. This document is the handoff boundary from the accepted Alpha 33 baseline.
