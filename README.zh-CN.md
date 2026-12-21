# Phobia-Safe Gaming Hub

[English](README.md) | [简体中文](README.zh-CN.md)

零接触游戏视觉屏蔽补丁库 — 无需接触原图与敏感词，即装即用。

- **门户网站**：<https://down1982.github.io/phobia-safe-gaming-hub/>
- **0 号样板**：[《为了吾王（初代）》— FTK-TargetEntityFilter](https://github.com/down1982/FTK-TargetEntityFilter)
- **协作模板**：[open-mod-template](https://github.com/down1982/open-mod-template)

## 目录结构
| 路径 | 用途 |
| :--- | :--- |
| `portal/` | 单屏双语静态补丁库页面（GitHub Pages） |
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
