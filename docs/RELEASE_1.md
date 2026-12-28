# BoobLab Release 1

**Product label:** Release 1  
**Release identifier:** 1  
**Final development baseline:** `0.2.0-alpha.34` (Alpha 34)

## What Release 1 represents

Release 1 is the first numbered BoobLab product release. It brings together the completed Alpha 31–34 feature roadmap under one current product identity. The former `0.2.0-alpha.34` identifier remains the final pre-release development version and is deliberately preserved in the in-app About page and full development history.

This is a product-label and packaging change. It does not rewrite historical version identifiers, remove the Alpha milestones, or claim that owner-side device testing and distribution approvals have been completed.

## Included experience

- BoobLab Signature as the default control-deck interface, with Classic retained as an option.
- Eight rig-compatible base models, eighteen live shape profiles, complexion presets, and optional adult-detail variants.
- Twenty-five shader-backed Studio visual modes and fifteen environment themes.
- Wardrobe Studio with saved configuration support, materials, fabrics, and runtime clothing coverage.
- Refined soft-body simulation, touch and device-motion input, procedural sound, and local session statistics.
- Complete saved-look workflows: create, load, update, rename, duplicate, delete, JSON export/import, legacy import compatibility, and storage fallback reporting.
- Automated model, asset, wardrobe, runtime, and static-package checks.

## Development milestones

| Milestone | Focus |
| --- | --- |
| Alpha 31 | BoobLab Signature, expanded visual modes, and environment experience |
| Alpha 32 | Materials, skin response, lighting, and environment fidelity |
| Alpha 33 | Model/wardrobe compatibility and regression protection |
| Alpha 34 | Saved-look workflows, portability, and release packaging |
| Release 1 | Consolidated product identity and first numbered web bundle |

The full implementation history remains in [VERSION_0.2.md](VERSION_0.2.md). The original final-alpha acceptance record remains in [ALPHA34_RELEASE_CHECKLIST.md](ALPHA34_RELEASE_CHECKLIST.md).

## Release validation and distribution notes

- The automated checks are run by the BoobLab Regression and Release 1 GitHub Actions workflow.
- Target-device browser/WebGL verification still needs to be performed and recorded on the intended desktop and mobile browsers.
- The project owner must confirm that every project-supplied voice clip is original or authorised for the intended redistribution and use.
- Age-assurance, adult-content, privacy, and distribution requirements must be reviewed for each intended jurisdiction and platform. The app's 18+ acknowledgement is local self-attestation, not formal identity or age verification.
- The Release 1 web bundle is a static site package. The workflow uploads it as an artifact; it does not automatically publish a GitHub Release or deploy the site.

Do not treat the Release 1 label as evidence that the manual, rights, or jurisdictional checks above are complete.
