$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
Set-Location $RepoRoot

Write-Host "BoobLab 18+ detail asset build" -ForegroundColor Cyan

$Branch = (git branch --show-current).Trim()
if ($LASTEXITCODE -ne 0 -or $Branch -ne "main") {
    throw "Run this helper from the main branch. Current branch: $Branch"
}

git diff --quiet
if ($LASTEXITCODE -ne 0) {
    throw "Tracked working-tree edits found. Commit or stash them before running this helper."
}
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
    throw "Staged changes found. Commit or unstage them before running this helper."
}

git pull --ff-only origin main
if ($LASTEXITCODE -ne 0) { throw "Could not fast-forward from origin/main." }

$BlenderExe = $env:BLENDER_EXE
if (-not $BlenderExe) {
    $Command = Get-Command blender -ErrorAction SilentlyContinue
    if ($Command) { $BlenderExe = $Command.Source }
}
if (-not $BlenderExe) {
    $Roots = @(
        (Join-Path $env:ProgramFiles "Blender Foundation"),
        (Join-Path $env:LOCALAPPDATA "Programs\Blender Foundation")
    ) | Where-Object { $_ -and (Test-Path $_) }
    $Found = foreach ($Root in $Roots) {
        Get-ChildItem -Path $Root -Filter "blender.exe" -File -Recurse -ErrorAction SilentlyContinue
    }
    $Candidate = $Found | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($Candidate) { $BlenderExe = $Candidate.FullName }
}
if (-not $BlenderExe -or -not (Test-Path $BlenderExe)) {
    throw "Blender was not found. Set BLENDER_EXE to the full path of blender.exe and rerun."
}

$Builder = Join-Path $RepoRoot "model\tools\build_18plus_variants.py"
Write-Host "Using Blender: $BlenderExe"
& $BlenderExe -b --python $Builder -- --repo-root $RepoRoot
if ($LASTEXITCODE -ne 0) { throw "Blender asset generation failed with exit code $LASTEXITCODE." }

$Assets = @(
    "site/models/classic-18plus.glb",
    "site/models/petite-18plus.glb",
    "site/models/fuller-18plus.glb",
    "site/models/wide-18plus.glb"
)
foreach ($Asset in $Assets) {
    if (-not (Test-Path (Join-Path $RepoRoot $Asset))) {
        throw "Expected generated asset is missing: $Asset"
    }
}

git add -- $Assets
if ($LASTEXITCODE -ne 0) { throw "Could not stage generated GLB assets." }

git diff --cached --quiet
if ($LASTEXITCODE -eq 0) {
    Write-Host "The generated assets are already up to date; nothing to commit." -ForegroundColor Yellow
    exit 0
}

git commit -m "Add optional 18+ detail model variants"
if ($LASTEXITCODE -ne 0) { throw "Git commit failed. The generated assets remain in site/models/." }

git push origin main
if ($LASTEXITCODE -ne 0) {
    throw "Push failed. The commit is local; run 'git push origin main' after resolving Git authentication."
}

Write-Host "18+ detail variants generated, committed, and pushed successfully." -ForegroundColor Green
