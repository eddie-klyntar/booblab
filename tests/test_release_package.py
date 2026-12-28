from __future__ import annotations

import importlib.util
import tempfile
import unittest
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODULE_PATH = ROOT / "tools" / "package_release.py"
SPEC = importlib.util.spec_from_file_location("booblab_package_release", MODULE_PATH)
assert SPEC and SPEC.loader
package_release = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(package_release)


class ReleasePackageTests(unittest.TestCase):
    def test_static_release_bundle_is_complete_and_integrity_checked(self):
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary) / "booblab-web.zip"
            version, size = package_release.build_release_bundle(output)

            self.assertEqual(version, "1")
            self.assertGreater(size, 0)
            with zipfile.ZipFile(output, "r") as archive:
                self.assertIsNone(archive.testzip())
                names = set(archive.namelist())
                for required in (
                    "index.html",
                    "js/app-dialogs.js",
                    "js/age-gate.js",
                    "js/main.js",
                    "data/models.json",
                    "models/classic.glb",
                    "LICENSE",
                    "README.md",
                    "docs/AUDIO_CREDITS.md",
                    "docs/ALPHA34_RELEASE_CHECKLIST.md",
                    "docs/RELEASE_1.md",
                    "docs/VERSION_0.2.md",
                    "docs/CLOUDFLARE_DEPLOYMENT.md",
                ):
                    self.assertIn(required, names)


if __name__ == "__main__":
    unittest.main()
