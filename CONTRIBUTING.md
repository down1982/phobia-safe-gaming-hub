# Contributing Guide

[English](CONTRIBUTING.md) | [简体中文](CONTRIBUTING.zh-CN.md)

Thank you for helping make games safer and more accessible for everyone!

## 1. Request a game
Select **Request a game** on the [website](https://down1982.github.io/phobia-safe-gaming-hub/?lang=en-US#request) or open a [game request](https://github.com/down1982/phobia-safe-gaming-hub/issues/new?template=game_wish.yml). Enter a game title and a category code. The engine and notes are optional. Leave out images and sensitive details. The website opens a draft on GitHub. If you submit it, your request and GitHub username will be public.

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

## Translating the portal

1. Translate every `portal.*` key from `locales/en-US.json` into `locales/portal/<tag>.json`. English and Simplified Chinese use the root dictionaries. Preserve product names, shortcuts and placeholders.
2. Register the language tag, native name and English name in `catalog/languages.json`. Add `"dir": "rtl"` for right-to-left scripts.
3. Serve the repository locally and open `/portal/?lang=<tag>`. Check narrow screens, instructions, filters and the request form. Do not upload gameplay images or sensitive descriptions.
4. Run `pwsh -File tools/validate-platform.ps1` and `node tools/test-languages.mjs`.

## Maintaining the library and engine roadmap

- Give each entry in the `games` array in `catalog/games.json` a unique `id`. Use `titleKey`, `summaryKey` and `guideKeys` for localized names, descriptions and installation steps. Link only to published packages. Unavailable downloads are hidden.
- Add engine records to the `engines` array. Set `path` to the documentation folder under `adapters/`. Change `planned` to `available` only when an implementation exists. Keep the homepage introduction independent of any one game.
