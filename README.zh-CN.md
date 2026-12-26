# Phobia-Safe Gaming Hub

[English](README.md) | [简体中文](README.zh-CN.md)

我们为不同游戏开发视觉过滤模组，帮助玩家避开容易引起不适的画面。玩家可以申请新游戏，开发者可以贡献引擎适配器和规则包。

[访问首页](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN) · [模组目录](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN#mods) · [引擎计划](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN#engines) · [参与贡献](CONTRIBUTING.zh-CN.md)

Unity Mono 已有通用适配器。Unreal Engine 和 Godot 处于规划阶段。引擎适配状态不代表所有使用该引擎的游戏都已有模组。

## 网站语言和下载

[中文入口](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN) · [English](https://down1982.github.io/phobia-safe-gaming-hub/?lang=en-US)

门户提供 104 个语言及地区选项。点击地球图标，可按本地名称、英文名或语言代码搜索。使用 `?lang=ja` 等链接只影响本次访问，手动选择会保存在浏览器中。「跟随浏览器」会清除偏好。缺少译文时使用英语。部分译文由 AI 辅助生成，欢迎母语者校对。

向下滚动一屏或点击「浏览模组」即可进入[模组目录](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN#mods)。触屏设备上，点按搜索框时才会调出键盘。每款模组都列出兼容环境、实测范围、当前版本和发布日期。展开「安装指南」可查看安装步骤，展开「版本记录」可查看历次发行及更新说明。

导航菜单和页面下方的[申请区](https://down1982.github.io/phobia-safe-gaming-hub/?lang=zh-CN#request)都有「申请适配」入口。「开发者」区展示引擎计划和模组模板。「文档」菜单可打开本指南、[贡献说明](CONTRIBUTING.zh-CN.md)和[平台更新日志](CHANGELOG.zh-CN.md)。

网站默认使用深色主题，页脚可选择浅色、深色或跟随系统，浏览器会在本地保存偏好。网站自行托管[标题字体](portal/fonts/)。

首页图形展示光线穿过三层玻璃的过程，只有两处微光沿固定路径移动。点击角落的按钮可以暂停或继续播放，浏览器会记住手动暂停的选择。画面滚出视野、切到后台标签页或打开对话框时，动画会自动暂停。开启系统「减少动态效果」后画面默认静止，仍可在本次访问中手动播放。

首个项目[《为了吾王》初代](https://github.com/down1982/FTK-TargetEntityFilter) v1.2.0 提供 ZIP 手动安装和 FOMOD 管理器安装。游戏内 Mod 目前支持简体中文和英语。安装说明可在页面内展开。分类只显示中性编号。

## 目录结构
| 路径 | 用途 |
| :--- | :--- |
| `portal/` | 多语言静态网站、模组目录与引擎计划（GitHub Pages） |
| `catalog/` | 脱敏抽象类别与游戏目录 JSON |
| `adapters/` | 游戏无关的 Unity BepInEx 5 通用内核（`PhobiaSafe.Unity.Core`）与扩展路线图 |
| `spec/` 与 `rule-packs/` | 规则包 v2 Schema 与物理隔离的内部 ID 规则包 |
| `tools/` | 静默扫描脚本与跨平台校验工具 |

## 常用命令
```powershell
# 校验双语词条、Schema、门户完整性与零敏感词红线
powershell -ExecutionPolicy Bypass -File tools/validate-platform.ps1

# 本地编译 Unity 通用内核（需在 Directory.Build.props.user 配置本机 GameDir）
dotnet build adapters/unity-bepinex5/PhobiaSafe.Unity.Core/PhobiaSafe.Unity.Core.csproj -c Release
```

## 协议
[MIT](LICENSE)
