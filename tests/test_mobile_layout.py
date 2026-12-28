from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "site" / "index.html").read_text(encoding="utf-8")
MOBILE_CSS = (ROOT / "site" / "css" / "mobile.css").read_text(encoding="utf-8")
WORKFLOW = (ROOT / ".github" / "workflows" / "model-wardrobe-regression.yml").read_text(encoding="utf-8")


class MobileLayoutContractTests(unittest.TestCase):
    def test_mobile_stylesheet_is_loaded_after_the_base_styles(self):
        self.assertIn('href="css/mobile.css?v=1"', HTML)
        self.assertIn('media="(max-width: 38rem)"', HTML)

    def test_phone_navigation_is_a_five_item_grid_and_resets_tablet_transform(self):
        self.assertIn("grid-template-columns: repeat(5, minmax(0, 1fr));", MOBILE_CSS)
        self.assertIn("transform: none;", MOBILE_CSS)
        self.assertIn("body[data-interface=\"signature\"] #toolbar", MOBILE_CSS)

    def test_touch_controls_respect_safe_areas_and_keep_secondary_controls_above_dock(self):
        self.assertIn("env(safe-area-inset-bottom)", MOBILE_CSS)
        self.assertIn("#links", MOBILE_CSS)
        self.assertIn("#zoom", MOBILE_CSS)
        self.assertIn("#status-controls", MOBILE_CSS)

    def test_studio_panels_use_scrollable_mobile_bottom_sheets(self):
        self.assertIn("#models-sheet", MOBILE_CSS)
        self.assertIn("#wardrobe-sheet", MOBILE_CSS)
        self.assertIn("#themes-sheet", MOBILE_CSS)
        self.assertIn("overscroll-behavior: contain;", MOBILE_CSS)
        self.assertIn("max-height: calc(100dvh - 1rem);", MOBILE_CSS)

    def test_mobile_stylesheet_changes_trigger_regression_ci(self):
        self.assertEqual(WORKFLOW.count("'site/css/mobile.css'"), 2)


if __name__ == "__main__":
    unittest.main()
