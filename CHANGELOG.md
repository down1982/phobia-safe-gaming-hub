# Changelog

[English](CHANGELOG.md) | [简体中文](CHANGELOG.zh-CN.md)

All notable changes to Phobia-Safe Gaming Hub will be documented in this file.

## 2026-12-26
- Put the cross-game project first. Added library and engine roadmap tabs, per-game guides, keyboard navigation and automatic dark and light themes.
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
