# 贡献指南

[English](CONTRIBUTING.md) | [简体中文](CONTRIBUTING.zh-CN.md)

感谢你一同参与打造更安全、更包容的游戏无障碍公益生态！

## 1. 申请游戏适配
在[网站](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN#request)点击**申请适配**，或直接打开 [GitHub 申请表单](https://github.com/down1982/phobia-safe-gaming-hub/issues/new?template=game_wish.yml)。填写游戏名称并选择分类编号即可，引擎和备注均为选填项。请勿上传图片或描述敏感内容。网站会在 GitHub 打开草稿，确认提交后，申请内容和 GitHub 用户名将公开显示。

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

## 翻译门户

1. 在 `locales/portal/<语言标签>.json` 中翻译 `locales/en-US.json` 的全部 `portal.*` 键。英语和简中仍使用根目录的两份词典。请保留技术名词、快捷键及占位符。
2. 将语言代码、本地名称和英文名加入 `catalog/languages.json`。从右向左书写的语言增加 `"dir": "rtl"`。
3. 在本地静态服务器访问 `/portal/?lang=语言标签`，检查窄屏、安装说明、分类和申请表单。请勿上传实际游戏画面或敏感描述。
4. 运行 `pwsh -File tools/validate-platform.ps1` 和 `node tools/test-languages.mjs`。

## 维护模组目录与引擎计划

- 在 `catalog/games.json` 的 `games` 数组中为每款游戏分配唯一的 `id`。为本地化名称、摘要及安装步骤分别设置 `titleKey`、`summaryKey` 和 `guideKeys`。只提供已经发布的下载地址，缺少的安装方式会自动隐藏。
- 将引擎记录放在 `engines` 数组中，用 `path` 指向 `adapters/` 下的说明目录。仅在有可用实现后才将状态从 `planned` 改为 `available`。首页主视觉保持与具体游戏无关。
