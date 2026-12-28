from __future__ import annotations

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


class CloudflareDeploymentTests(unittest.TestCase):
    def test_wrangler_config_targets_the_static_site_directory(self):
        config = json.loads((ROOT / "wrangler.jsonc").read_text(encoding="utf-8"))

        self.assertEqual(config["name"], "booblab")
        self.assertEqual(config["compatibility_date"], "2026-12-28")
        self.assertIs(config["workers_dev"], True)
        self.assertIs(config["preview_urls"], True)
        self.assertEqual(config["assets"]["directory"], "./site")
        self.assertNotIn("not_found_handling", config["assets"])

    def test_wrangler_is_pinned_and_has_expected_commands(self):
        package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))

        self.assertIs(package["private"], True)
        self.assertEqual(package["devDependencies"]["wrangler"], "4.177.0")
        self.assertEqual(package["scripts"]["deploy"], "wrangler deploy")
        self.assertEqual(package["scripts"]["preview"], "wrangler preview")
        self.assertEqual(package["scripts"]["dev"], "wrangler dev")

    def test_about_documentation_links_resolve_outside_the_static_site_root(self):
        html = (SITE / "index.html").read_text(encoding="utf-8")

        self.assertIn(
            'href="https://github.com/eddie-klyntar/booblab/blob/main/docs/RELEASE_1.md"',
            html,
        )
        self.assertIn(
            'href="https://github.com/eddie-klyntar/booblab/blob/main/docs/VERSION_0.2.md"',
            html,
        )
        self.assertNotIn('href="docs/RELEASE_1.md"', html)
        self.assertNotIn('href="docs/VERSION_0.2.md"', html)

    def test_static_privacy_copy_discloses_cloudflare_request_processing(self):
        html = (SITE / "index.html").read_text(encoding="utf-8")
        self.assertIn("Cloudflare processes your IP address and request metadata", html)
        self.assertIn("https://www.cloudflare.com/privacypolicy/", html)

    def test_static_assets_have_safe_response_headers(self):
        headers = (SITE / "_headers").read_text(encoding="utf-8")
        self.assertIn("X-Content-Type-Options: nosniff", headers)
        self.assertIn("Referrer-Policy: strict-origin-when-cross-origin", headers)
        self.assertIn("X-Frame-Options: DENY", headers)

    def test_static_asset_count_and_individual_sizes_fit_workers_free_limits(self):
        files = [path for path in SITE.rglob("*") if path.is_file()]

        self.assertLessEqual(len(files), 20_000)
        self.assertTrue(files)
        self.assertLessEqual(max(path.stat().st_size for path in files), 25 * 1024 * 1024)

    def test_deployment_guide_covers_static_fallback_and_public_adult_asset_limitations(self):
        guide = (ROOT / "docs" / "CLOUDFLARE_DEPLOYMENT.md").read_text(encoding="utf-8")

        self.assertIn("Workers Static Assets", guide)
        self.assertIn("npx wrangler deploy", guide)
        self.assertIn("site/", guide)
        self.assertIn("this-tab-only", guide)
        self.assertIn("directly addressable", guide)
        self.assertIn("self-attestation", guide)
        self.assertIn("Cloudflare's current service terms", guide)


if __name__ == "__main__":
    unittest.main()
