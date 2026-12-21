# Phobia-Safe Gaming Hub

[English](README.md) | [简体中文](README.zh-CN.md)

**Beyond Trigger Warnings — Direct Zero-Contact Client-Side Protection.**

Existing accessibility resources often stop at warning players *whether* a game contains distressing content. **Phobia-Safe Gaming Hub** closes the final gap by providing open-source, free, zero-contact client-side mods and rule packs that replace or visually neutralize specific entity categories—without requiring affected players to ever see trigger names, images, or raw configuration IDs.

- **Live Web Portal (GitHub Pages)**: <https://down1982.github.io/phobia-safe-gaming-hub/>
- **Game #0 Pilot (Verified)**: [For The King — FTK-TargetEntityFilter](https://github.com/down1982/FTK-TargetEntityFilter)
- **Collaboration Standard Template**: [open-mod-template](https://github.com/down1982/open-mod-template)

## Three-Pillar Architecture
1. **Reusable Engine Adapters (`adapters/`)**
   - `adapters/unity-bepinex5/PhobiaSafe.Unity.Core/` — A **100% game-agnostic** BepInEx 5 (`net35`) core library providing rule pack loading, bilingual localization, translucent 3D geometric placeholders, 2D texture/sprite replacement, UI text sanitization, and an optional generic scene-sweep guardian.
   - Roadmaps prepared for `adapters/unreal-ue4ss/` and `adapters/godot/`.
2. **Standardized Rule Pack Spec (`spec/` & `rule-packs/`)**
   - Formal JSON Schema v2 (`spec/rule-pack.schema.json`) shared across engines and games.
   - All internal entity/asset tokens remain strictly isolated inside `rule-packs/<game-id>/<category>.rules.json`.
3. **Zero-Contact Bilingual Portal (`portal/` & `catalog/`)**
   - Static, calming, build-free HTML/CSS/JS portal with live `EN / 中文` switching, pure geometric SVG category emblems, game directory, download links, and an anonymous wish wall powered by GitHub Issues.

## Zero-Contact Ethics
- **No Trigger Visuals or Terms**: Public pages, code, docs, configs, and logs use abstract category codes only (e.g., `Category-LR01`, `TargetEntity`).
- **No Player Auditing**: Affected players simply pick an abstract category and install; all asset scanning and in-game verification are handled by non-phobic volunteers and AI agents.
- **Open-Source & Forever Free**: Licensed under the [MIT License](LICENSE).

## Quick Verification
```powershell
powershell -ExecutionPolicy Bypass -File tools/validate-platform.ps1
```
To build the universal Unity adapter locally (pointing `<GameDir>` to any Unity Mono BepInEx 5 game in `Directory.Build.props.user`):
```powershell
dotnet build adapters/unity-bepinex5/PhobiaSafe.Unity.Core/PhobiaSafe.Unity.Core.csproj -c Release
```

## License
Released under the [MIT License](LICENSE).
