# 更新日志

[English](CHANGELOG.md) | [简体中文](CHANGELOG.zh-CN.md)

本项目的所有重要变更都会记录在此文件中。

## 2026-12-26
- 首屏改为全屏展示，以薄荷绿和浅蓝色曲线呈现动效。滚动或点击「浏览模组」即可进入下方目录。触屏设备点按搜索框时才调出键盘。
- 首页改用银蓝色像素落日，首屏只保留「浏览模组」主按钮。「申请适配」移入导航菜单，精简模组列表与搜索控件。
- 跨游戏项目首页默认使用深色主题。新增动态像素落日、多语言暂停按钮和减少动态效果支持。标题字体在站内托管，另可选择浅色主题或跟随系统。
- 模组目录与引擎计划分区展示，支持键盘导航与直接链接。明确说明游戏适配申请在 GitHub 提交后公开。
- 新增 104 个语言及地区选项、浏览器语言匹配、可分享链接、从右向左排版和自动化词条校验。
- 更新《为了吾王》初代下载至 v1.2.0，增加站内安装指南。筛选器仅显示抽象编号，申请表单在 GitHub 打开草稿。

## [0.1.0] - 2026-12-21
### 新增
- 初始化三大支柱平台 MVP 架构（`adapters/`、`spec/` 与 `rule-packs/`、`portal/` 与 `catalog/`）。
- 发布标准化规则包 JSON Schema v2 规范（`spec/rule-pack.schema.json`）。
- 静默迁移 0 号样板游戏《为了吾王（初代）》已验证规则包至 `rule-packs/for-the-king-1/category-lr01.rules.json`。
- 完成游戏无关的 Unity BepInEx 5 通用适配器内核（`PhobiaSafe.Unity.Core`，`net35`，零 `Assembly-CSharp` 依赖）及可选通用场景兜底守卫。
- 新增可复用静默资产扫描脚本（`tools/silent-unity-scanner.ps1`）与跨平台平台校验脚本（`tools/validate-platform.ps1`）。
- 上线零接触双语静态门户站（`portal/`）与 GitHub Pages 自动部署工作流。
