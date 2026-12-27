from __future__ import annotations

import argparse
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
REQUIRED_SITE_FILES = ("index.html", "js/age-gate.js", "js/main.js", "data/models.json")
REQUIRED_DOCUMENTS = (
    "docs/AGE_GATE.md",
    "docs/18PLUS_DETAILS.md",
    "docs/AUDIO_CREDITS.md",
    "docs/ALPHA34_RELEASE_CHECKLIST.md",
)


def fail(message: str) -> None:
    raise RuntimeError(message)


def read_version() -> str:
    html = (SITE / "index.html").read_text(encoding="utf-8")
    match = re.search(r'<span\s+id="app-version"\s+class="version-pill">v([^<]+)</span>', html)
    if not match:
        fail("Could not read the application version from site/index.html.")
    version = match.group(1).strip()
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    history = (ROOT / "docs" / "VERSION_0.2.md").read_text(encoding="utf-8")
    if version not in readme or version not in history:
        fail("The application, README and version history do not agree on the release version.")
    return version


def verify_import_map() -> None:
    html = (SITE / "index.html").read_text(encoding="utf-8")
    match = re.search(r'<script\s+type="importmap">\s*(\{[\s\S]*?\})\s*</script>', html)
    if not match:
        fail("site/index.html has no valid import map.")
    imports = json.loads(match.group(1)).get("imports", {})
    if not imports:
        fail("The module import map is empty.")
    for specifier, target in imports.items():
        if not isinstance(target, str) or not target.startswith("./"):
            continue
        relative = target.split("?", 1)[0].removeprefix("./")
        resolved = (SITE / relative).resolve()
        try:
            resolved.relative_to(SITE.resolve())
        except ValueError:
            fail("Import-map target escapes site/: " + str(specifier))
        if target.endswith("/"):
            if not resolved.is_dir():
                fail("Missing import-map directory target: " + target)
        elif not resolved.is_file():
            fail("Missing import-map file target: " + target)


def verify_model_assets() -> None:
    catalogue = json.loads((SITE / "data" / "models.json").read_text(encoding="utf-8"))
    models = catalogue.get("models")
    if not isinstance(models, list) or len(models) != 8:
        fail("The release catalogue must contain all eight supported models.")
    for model in models:
        for field in ("asset", "adultAsset"):
            asset = model.get(field)
            if not asset:
                continue
            if not isinstance(asset, str) or asset.startswith(("/", "\\")) or "://" in asset:
                fail("Unsafe model asset path in " + str(model.get("id")) + ": " + str(asset))
            resolved = (SITE / asset).resolve()
            try:
                resolved.relative_to(SITE.resolve())
            except ValueError:
                fail("Model asset escapes site/: " + asset)
            if not resolved.is_file():
                fail("Missing model asset: " + asset)


def collect_release_files() -> list[tuple[Path, str]]:
    files: list[tuple[Path, str]] = []
    for path in sorted(SITE.rglob("*")):
        if path.is_file() and not path.is_symlink():
            files.append((path, path.relative_to(SITE).as_posix()))
    for relative in ("README.md", "LICENSE"):
        path = ROOT / relative
        if not path.is_file():
            fail("Missing release notice: " + relative)
        files.append((path, relative))
    for relative in REQUIRED_DOCUMENTS:
        path = ROOT / relative
        if not path.is_file():
            fail("Missing release document: " + relative)
        files.append((path, relative))
    return files


def build_release_bundle(output_path: Path) -> tuple[str, int]:
    for relative in REQUIRED_SITE_FILES:
        if not (SITE / relative).is_file():
            fail("Missing required application file: " + relative)
    version = read_version()
    verify_import_map()
    verify_model_assets()
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for source, archive_name in collect_release_files():
            archive.write(source, archive_name)

    with zipfile.ZipFile(output_path, "r") as archive:
        damaged = archive.testzip()
        if damaged:
            fail("The generated web bundle failed its ZIP integrity check: " + damaged)
        names = set(archive.namelist())
        for required in ("index.html", "js/age-gate.js", "js/main.js", "data/models.json", "LICENSE"):
            if required not in names:
                fail("The generated web bundle is missing " + required)
    return version, output_path.stat().st_size


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate and package the BoobLab static web application.")
    parser.add_argument("--output", type=Path, help="Output ZIP path (defaults to dist/booblab-<version>-web.zip).")
    args = parser.parse_args()
    version = read_version()
    output = args.output or (ROOT / "dist" / ("booblab-" + version + "-web.zip"))
    built_version, size = build_release_bundle(output)
    print("Validated BoobLab " + built_version + " static web bundle: " + str(output))
    print("Archive size: " + str(size) + " bytes")


if __name__ == "__main__":
    main()
