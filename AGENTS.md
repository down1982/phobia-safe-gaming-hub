# AGENTS.md — Phobia-Safe Gaming Hub Collaboration Charter

This repository powers the **Phobia-Safe Gaming Hub**, an open-source, zero-contact accessibility mod platform built on the **Open Mod Collaboration & Bilingual Publishing Standard**. All AI agents, volunteers, and maintainers must follow these rules strictly.

## 1. Three-Pillar Architecture Boundaries
- `adapters/` — **Reusable engine adapters.**
  - `adapters/unity-bepinex5/PhobiaSafe.Unity.Core/` must stay **100% game-agnostic** (zero reference to any game's `Assembly-CSharp.dll`).
  - Game-specific Harmony hooks live in dedicated game repositories (like `down1982/FTK-TargetEntityFilter`) consuming this core.
- `spec/` & `rule-packs/` — **Standardized v2 Rule Pack specification & isolated data.**
  - Every game rule pack must conform to `spec/rule-pack.schema.json` (`schemaVersion: 2`).
  - Game-specific internal entity IDs, asset tokens, texture tokens, and text keys live **strictly** inside `rule-packs/<game-id>/<category>.rules.json`.
- `portal/` & `catalog/` — **Zero-contact static bilingual web portal.**
  - No build step required; deployed directly to GitHub Pages.
  - Only pure geometric inline SVG icons and abstract category codes are allowed.

## 2. Strict Zero-Contact Sanitization Guardrail (Non-Negotiable)
- **Never write specific trigger creature/animal names, sensitive keywords, trigger images, or physical appearance descriptions** anywhere outside `rule-packs/`, including:
  - C# source code, comments, or log output
  - `README*.md`, `CONTRIBUTING*.md`, `CHANGELOG*.md`, `AGENTS.md`
  - `catalog/*.json`, `locales/*.json`, `spec/*.json`
  - `portal/index.html`, `portal/styles.css`, `portal/app.js`
  - `tools/*.ps1`, `.github/**/*`, commit messages, and issue/PR replies
- Always use neutral abstract identifiers: `TargetEntity`, `FilteredUnit`, `Category-LR01`, `Category-AR01`, `Category-IN01`, `Category-AQ01`, `Category-CL01`.

## 3. Mandatory Bilingual Standard (`en-US` + `zh-CN`)
- Every user-facing string in **both** the web portal (`portal.*`) and the universal Unity adapter (`unity.config.*`, `unity.log.*`) must be defined in `locales/en-US.json` and `locales/zh-CN.json` with 100% key and `{0}/{1}` placeholder parity.
- Keep `README.md` / `README.zh-CN.md`, `CONTRIBUTING.md` / `CONTRIBUTING.zh-CN.md`, and `CHANGELOG.md` / `CHANGELOG.zh-CN.md` synchronized.

## 4. Volunteer + Agent Silent Scanning Protocol
- **Never ask affected players to inspect raw rule packs or verify unfiltered models.**
- Non-phobic volunteers and AI agents run `tools/silent-unity-scanner.ps1` using a **local, gitignored** keyword file (`private-keywords.local.txt`).
- The scanner writes internal tokens directly to `rule-packs/<game-id>/<category>.rules.json` and prints **only numeric counts** to stdout.

## 5. Copyright & Repository Hygiene
- Never commit copyrighted game assemblies (`Assembly-CSharp.dll`, `UnityEngine*.dll`, etc.) or extracted game assets.
- Use `Directory.Build.props.user` (gitignored) for local game installation paths.

## 6. Required Pre-PR Verification
Run before opening or updating any pull request:
```powershell
powershell -ExecutionPolicy Bypass -File tools/validate-platform.ps1
```
(Or `./tools/validate-platform.ps1` via `pwsh` on Linux/macOS.)
