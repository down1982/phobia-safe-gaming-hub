# 贡献指南

[English](CONTRIBUTING.md) | [简体中文](CONTRIBUTING.zh-CN.md)

感谢你一同参与打造更安全、更包容的游戏无障碍公益生态！

## 1. 玩家通道 — 匿名提交许愿
前往[公益门户许愿墙](https://down1982.github.io/phobia-safe-gaming-hub/)或直接创建 [Game Wish Issue](https://github.com/down1982/phobia-safe-gaming-hub/issues/new?template=game_wish.yml)。只需填写**游戏名称**、**引擎（选填）**与**抽象类别编号**，无需描述任何具体细节。

## 2. 志愿者与 AI Agent — 适配新游戏（规则包 v2）
1. 在本地准备一个**不会提交到 Git** 的关键词文件（例如 `private-keywords.local.txt`，已被 `.gitignore` 忽略）。
2. 运行静默扫描脚本：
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
   脚本仅向控制台输出**匹配数量统计**，不会泄露任何原始词条。
3. 在 `catalog/games.json` 添加脱敏后的游戏目录条目（仅使用抽象类别代号）。
4. 运行 `tools/validate-platform.ps1` 校验全部通过后提交 PR。

## 3. 引擎开发者 — 扩展通用适配器
- 保持 `adapters/unity-bepinex5/PhobiaSafe.Unity.Core/` 完全不依赖任何游戏的 `Assembly-CSharp.dll`。
- 所有用户可见文本统一写入 `locales/en-US.json` 与 `locales/zh-CN.json`。
- 针对单一游戏的深度 Harmony 补丁请放入独立游戏仓库中，并复用 `PhobiaSafe.Unity.Core`。

## 提交 PR 前自检
```powershell
powershell -ExecutionPolicy Bypass -File tools/validate-platform.ps1
```
