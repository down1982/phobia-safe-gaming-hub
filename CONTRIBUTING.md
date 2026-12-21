# Contributing Guide

[English](CONTRIBUTING.md) | [简体中文](CONTRIBUTING.zh-CN.md)

Thank you for helping make games safer and more accessible for everyone!

## 1. For Players — Submit a Zero-Contact Wish
Use the **Wish Wall** on the [web portal](https://down1982.github.io/phobia-safe-gaming-hub/) or open a [Game Wish Issue](https://github.com/down1982/phobia-safe-gaming-hub/issues/new?template=game_wish.yml). You only need to share the **game name**, **engine (if known)**, and an **abstract category code**—never describe trigger details.

## 2. For Volunteers & AI Agents — Adapt a New Game (Rule Pack v2)
1. Prepare a **local, gitignored** keyword file (e.g., `private-keywords.local.txt`). Never commit it.
2. Run the silent scanner:
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools/silent-unity-scanner.ps1 `
     -GameDir "C:\Path\To\Game" `
     -GameId "example-game" `
     -GameTitleEn "Example Game" `
     -GameTitleZh "示例游戏" `
     -CategoryCode "Category-LR01" `
     -KeywordsFile "private-keywords.local.txt" `
     -OutputPath "rule-packs/example-game/category-lr01.rules.json"
   ```
   The scanner prints **only numeric counts** so sensitive tokens never enter terminal logs or chat transcripts.
3. Add a sanitized entry to `catalog/games.json` (abstract category codes only, no trigger text).
4. Run `tools/validate-platform.ps1` and open a Pull Request.

## 3. For Engine Developers — Add or Improve Adapters
- Keep `adapters/unity-bepinex5/PhobiaSafe.Unity.Core/` completely free of `Assembly-CSharp.dll` references.
- Use `locales/en-US.json` and `locales/zh-CN.json` for all user-facing strings.
- Put game-specific Harmony patches in a separate game repository referencing `PhobiaSafe.Unity.Core`.

## Pre-PR Check
```powershell
powershell -ExecutionPolicy Bypass -File tools/validate-platform.ps1
```
