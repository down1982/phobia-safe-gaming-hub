# Phobia-Safe Gaming Hub

[English](README.md) | [简体中文](README.zh-CN.md)

Zero-contact visual filter mods — install safely without seeing triggers.

- **Portal**: <https://down1982.github.io/phobia-safe-gaming-hub/>
- **Game #0**: [For The King — FTK-TargetEntityFilter](https://github.com/down1982/FTK-TargetEntityFilter)
- **Mod Template**: [open-mod-template](https://github.com/down1982/open-mod-template)

## Structure
| Path | Purpose |
| :--- | :--- |
| `portal/` | Single-screen bilingual static utility (GitHub Pages) |
| `catalog/` | Sanitized category & game directory JSON |
| `adapters/` | Game-agnostic Unity BepInEx 5 core (`PhobiaSafe.Unity.Core`) + engine roadmaps |
| `spec/` & `rule-packs/` | Rule Pack v2 schema & isolated internal ID packs |
| `tools/` | Silent Unity scanner & cross-platform validator |

## Commands
```powershell
# Validate locales, schema, portal & zero-leak guardrail
powershell -ExecutionPolicy Bypass -File tools/validate-platform.ps1

# Build universal Unity core locally (requires local GameDir in Directory.Build.props.user)
dotnet build adapters/unity-bepinex5/PhobiaSafe.Unity.Core/PhobiaSafe.Unity.Core.csproj -c Release
```

## License
[MIT](LICENSE)
