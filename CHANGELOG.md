# Changelog

[English](CHANGELOG.md) | [简体中文](CHANGELOG.zh-CN.md)

All notable changes to Phobia-Safe Gaming Hub will be documented in this file.

## 2026-12-26
- Redesigned the wordmark, navigation and full-screen introduction around three glass panels. Kept the existing palette and limited animation to two moving highlights.
- Added compatibility, release dates and expandable version history to the mod library. Added developer and documentation links and translated the new interface across 104 locales.
- Updated the homepage to describe what the mods hide or replace. Synced the description in link previews and the page shown without JavaScript.
- Moved the catalog below a full-screen introduction with animated mint and blue curves. Browsing on a touch screen now keeps the keyboard closed until the player taps search.
- Simplified the homepage to one main action and a cool silver-blue horizon. Moved game requests to the navigation menu and simplified the mod list and search controls.
- Made dark mode the default for the project homepage. Added an animated pixel sunset, a localized pause control, reduced motion support, locally served heading fonts and light and system theme options.
- Gave the library and engine roadmap separate sections, keyboard navigation and direct links. Clarified that a game request is public once submitted on GitHub.
- Added a picker for 104 locales, browser negotiation, language links, right-to-left layouts and automated translation checks.
- Updated For The King to v1.2.0 with inline installation instructions, code-only filters and a GitHub request draft.

## [0.1.0] - 2026-12-21
### Added
- Initialized the three-pillar platform MVP (`adapters/`, `spec/` & `rule-packs/`, `portal/` & `catalog/`).
- Defined formal Rule Pack JSON Schema v2 (`spec/rule-pack.schema.json`).
- Migrated Game #0 (*For The King*) verified rule pack silently to `rule-packs/for-the-king-1/category-lr01.rules.json`.
- Built game-agnostic universal Unity BepInEx 5 adapter (`PhobiaSafe.Unity.Core`, `net35`, zero `Assembly-CSharp` dependency) with generic scene fallback guardian.
- Added reusable silent Unity asset scanner (`tools/silent-unity-scanner.ps1`) and cross-platform validator (`tools/validate-platform.ps1`).
- Launched zero-contact bilingual static portal (`portal/`) with GitHub Pages deployment workflow.
