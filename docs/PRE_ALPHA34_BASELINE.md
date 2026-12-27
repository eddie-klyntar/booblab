# Pre-Alpha 34 — Accepted Baseline and Handoff

## Accepted baseline

- Application version at handoff: 0.2.0-alpha.33.
- Baseline branch: main.
- Baseline commit: f1225671a1d02f55b1f7c7cfef77871a96a6b957.
- Alpha 31 (diagnostic visual modes and Signature UI), Alpha 32 (materials/skin/theme lighting), and Alpha 33 (model/wardrobe regression protection) are merged.
- Historical Alpha 31 PR snapshots remain preserved at archive/alpha31-pr7-original-diagnostic-fix and archive/alpha31-pr8-original-visual-polish.
- The post-merge main-branch regression workflow passed before Alpha 34 began.

## Alpha 34 implementation

Alpha 34 completes the remaining saved-look workflow paths: create, load, update, rename, duplicate, delete, portable export/import, legacy import compatibility, and resilient browser-storage fallback. Restore now returns a success/failure result so the Studio does not close as though a failed model load succeeded.

The update also adds a repeatable static-site release package, import-map and model-asset checks, an Alpha 34 release checklist, and CI artifact packaging. See docs/ALPHA34_RELEASE_CHECKLIST.md for the implemented scope and outstanding manual/legal gates.

## Freeze boundaries

- No expansion of the model catalogue or new geometry systems.
- No additional shader modes, environment themes, wardrobe styles or experimental material systems.
- No physics rewrite or redesign of the accepted Signature/Classic interfaces.
- Only verified correctness, compatibility or security fixes outside the workflow scope may be considered as release blockers.

## Final acceptance

- GitHub Actions regression and package jobs are green on the release candidate.
- The eight models and optional variants, eighteen shape profiles, wardrobe categories, finishes, colours and preset controls pass the automated contracts.
- Saved configurations survive refresh where browser storage is available, import/export cleanly, and safely normalize legacy or invalid values.
- All twenty-five visual modes compile on the target GPU; theme transitions and seasonal effects remain stable.
- Signature and Classic layouts work at desktop and mobile widths.
- No missing assets, duplicate stateful module instances, unresolved console errors or broken local/server startup paths.
- Licence notices, project-supplied voice-clip permissions, age-assurance obligations and distribution constraints are reviewed and documented.
- Manual browser/WebGL and rights/distribution sign-offs are recorded before a stable public release.

**Status:** Alpha 34 implementation is in progress on alpha34-studio-workflows-release-prep. A green CI run and owner-side target-device/manual rights checks are required before the final release is ready.
