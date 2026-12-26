# Phobia-Safe Gaming Hub

[English](README.md) | [简体中文](README.zh-CN.md)

We build open-source visual filters for different games so players can avoid distressing content. Players can request a game, and developers can contribute engine adapters and rule packs.

[Visit the hub](https://down1982.github.io/phobia-safe-gaming-hub/) · [Mod library](https://down1982.github.io/phobia-safe-gaming-hub/#mods) · [Engine roadmap](https://down1982.github.io/phobia-safe-gaming-hub/#engines) · [Contribute](CONTRIBUTING.md)

A Unity Mono adapter is available. Unreal Engine and Godot support is planned. Each game still needs its own integration and testing.

## Website languages and downloads

[English](https://down1982.github.io/phobia-safe-gaming-hub/?lang=en-US) · [简体中文](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN)

The portal offers 104 language and regional options. Use the globe to search by native name, English name or language tag. A link such as `?lang=ja` overrides the current visit. Manual selection is saved locally. Choose “Use browser language” to reset. English is the fallback. AI-assisted translations are open to native-speaker review.

Scroll past the full-screen introduction or select **Browse mods** to reach the [mod library](https://down1982.github.io/phobia-safe-gaming-hub/#mods). On touch screens, the keyboard stays closed until you tap the search field. Each entry lists compatibility, test coverage, the current version and its release date. Open **Installation guide** for setup steps or **Version history** to browse past releases and their notes.

**Request a game** is in the navigation menu and the [request section](https://down1982.github.io/phobia-safe-gaming-hub/#request). **Developers** opens the engine roadmap and links to the mod template. **Docs** links to this guide, [contribution instructions](CONTRIBUTING.md) and the [platform changelog](CHANGELOG.md).

The website opens in dark mode by default. Use the footer to choose a light or dark theme or follow your system. The browser saves this choice locally. The portal serves its own [display fonts](portal/fonts/).

The homepage shows light passing through three glass panels. Two highlights move along the stationary paths. Use the corner button to pause or resume them. The browser remembers a pause. Animation stops offscreen, in a background tab or behind a dialog. If your system requests reduced motion, the illustration stays still unless you press play for this visit.

Our first project, [For The King](https://github.com/down1982/FTK-TargetEntityFilter) v1.2.0, offers a manual ZIP and a FOMOD installer. The in-game mod supports English and Simplified Chinese. Expand the installation guide in each directory entry. Categories use neutral codes only.

## Structure
| Path | Purpose |
| :--- | :--- |
| `portal/` | Multilingual static site, mod library and engine roadmap (GitHub Pages) |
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
