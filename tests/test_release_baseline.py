from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
JS = SITE / "js"

EXPECTED_SHARED_VERSIONS = {
    "stage.js": "8",
    "look.js": "19",
    "input.js": "8",
    "physics.js": "7",
}

EXPECTED_IMPORT_MAP = {
    "./js/input.js": "./js/input.js?v=8",
    "./js/look.js": "./js/look.js?v=19",
    "./js/physics.js": "./js/physics.js?v=7",
    "./js/stage.js": "./js/stage.js?v=8",
    "./js/models.js": "./js/models.js?v=8",
    "./js/wardrobe.js": "./js/wardrobe.js?v=13",
    "./js/themes.js": "./js/themes.js?v=4",
}


def read_import_map():
    html = (SITE / "index.html").read_text(encoding="utf-8")
    match = re.search(
        r'<script\s+type="importmap">\s*(\{[\s\S]*?\})\s*</script>',
        html,
    )
    if not match:
        raise AssertionError("site/index.html has no valid import map block.")
    return json.loads(match.group(1))["imports"], html


class ReleaseBaselineTests(unittest.TestCase):
    def test_release_label_and_alpha_provenance_are_preserved(self):
        _, html = read_import_map()
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        version_doc = (ROOT / "docs" / "VERSION_0.2.md").read_text(encoding="utf-8")

        self.assertIn('id="app-version" class="version-pill" data-release="1">Release 1', html)
        self.assertIn("Current product release:** Release 1", readme)
        self.assertIn("Current product release:** Release 1", version_doc)
        self.assertIn("0.2.0-alpha.34", readme)
        self.assertIn("0.2.0-alpha.34", version_doc)
        self.assertIn('<dialog id="about-card"', html)
        self.assertIn("Release 1", html)
        self.assertIn("ALPHA 31", html)
        self.assertIn("ALPHA 34", html)

    def test_about_and_privacy_dialogs_are_wired_accessibly(self):
        html = (SITE / "index.html").read_text(encoding="utf-8")
        dialogs = (JS / "app-dialogs.js").read_text(encoding="utf-8")
        self.assertIn('id="about" class="chip"', html)
        self.assertIn('id="about-card"', html)
        self.assertIn('id="privacy" class="chip"', html)
        self.assertIn('src="js/app-dialogs.js?v=1"', html)
        self.assertIn('dialog.showModal()', dialogs)
        self.assertIn('event.target === dialog', dialogs)

    def test_signature_documentation_matches_the_current_control_deck_layout(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        version_doc = (ROOT / "docs" / "VERSION_0.2.md").read_text(encoding="utf-8")
        self.assertIn("left-side Workspace rail", readme)
        self.assertIn("distinct studio control-deck layout", readme)
        self.assertIn("left Workspace rail", version_doc)
        self.assertNotIn("compact floating liquid-glass control dock", readme)
        self.assertNotIn("default compact liquid-glass layout", version_doc)

    def test_import_map_targets_are_present_and_current(self):
        imports, _ = read_import_map()
        for specifier, expected_target in EXPECTED_IMPORT_MAP.items():
            self.assertEqual(imports.get(specifier), expected_target, specifier)

        for target in imports.values():
            local = target.split("?", 1)[0]
            path = (SITE / local.removeprefix("./")).resolve()
            if local.endswith("/"):
                self.assertTrue(path.is_dir(), target)
            else:
                self.assertTrue(path.is_file(), target)

    def test_stateful_module_versions_are_consistent_across_runtime_sources(self):
        references = {name: set() for name in EXPECTED_SHARED_VERSIONS}
        for path in sorted(JS.glob("*.js")):
            source = path.read_text(encoding="utf-8")
            for name in EXPECTED_SHARED_VERSIONS:
                pattern = rf'["\'](?:\./)?{re.escape(name)}\?v=(\d+)["\']'
                references[name].update(re.findall(pattern, source))

        for name, expected in EXPECTED_SHARED_VERSIONS.items():
            self.assertTrue(references[name], f"No versioned runtime references found for {name}.")
            self.assertEqual(references[name], {expected}, f"Conflicting module copies for {name}.")

    def test_main_entrypoint_chain_resolves_to_real_modules(self):
        html = (SITE / "index.html").read_text(encoding="utf-8")
        age_gate = (JS / "age-gate.js").read_text(encoding="utf-8")
        main_import = re.search(r'import\("\./main\.js\?v=(\d+)"\)', age_gate)
        age_script = re.search(r'<script\s+type="module"\s+src="js/age-gate\.js\?v=(\d+)"', html)

        self.assertIsNotNone(main_import)
        self.assertIsNotNone(age_script)
        self.assertTrue((JS / "main.js").is_file())
        self.assertTrue((JS / "age-gate.js").is_file())

    def test_alpha34_release_workflows_and_manual_gates_are_documented(self):
        checklist = (ROOT / "docs" / "ALPHA34_RELEASE_CHECKLIST.md").read_text(encoding="utf-8")
        self.assertIn("0.2.0-alpha.34", checklist)
        self.assertIn("manual", checklist.lower())
        self.assertIn("project-supplied voice clips", checklist.lower())
        self.assertIn("feature freeze", checklist.lower())

    def test_saved_look_management_controls_are_connected(self):
        html = (SITE / "index.html").read_text(encoding="utf-8")
        wardrobe = (JS / "wardrobe.js").read_text(encoding="utf-8")
        main = (JS / "main.js").read_text(encoding="utf-8")
        for control_id in (
            "update-saved-look", "rename-saved-look", "export-saved-looks",
            "import-saved-looks", "saved-look-file", "saved-look-status",
        ):
            self.assertIn('id="' + control_id + '"', html)
        self.assertIn("parseSavedLooksImport", wardrobe)
        self.assertIn("serializeSavedLooks", wardrobe)
        self.assertIn("onLoadSnapshot(item.snapshot)", wardrobe)
        self.assertIn("if (!loaded) return false;", main)
        self.assertIn("return true;", main)

    def test_release_bundle_workflow_is_configured(self):
        workflow = (ROOT / ".github" / "workflows" / "model-wardrobe-regression.yml").read_text(encoding="utf-8")
        self.assertIn("tools/package_release.py", workflow)
        self.assertIn("actions/upload-artifact@v4", workflow)
        self.assertTrue((ROOT / "tools" / "package_release.py").is_file())


if __name__ == "__main__":
    unittest.main()
