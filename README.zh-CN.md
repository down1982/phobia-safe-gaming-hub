# Phobia-Safe Gaming Hub（无障碍恐惧屏蔽公益平台）

[English](README.md) | [简体中文](README.zh-CN.md)

**不止于“事前预警”，更直接提供零接触、可安装的客户端无障碍屏蔽方案。**

现有的游戏无障碍与触发预警站点大多停留在“告诉你游戏里有没有”；**Phobia-Safe Gaming Hub** 致力于补齐最后一环——通过开源免费的通用引擎内核与轻量化游戏规则包，在不要求患者接触任何原图、敏感词或底层配置的前提下，直接完成客户端视觉与刷怪替换保护。

- **双语零接触公益门户（GitHub Pages）**：<https://down1982.github.io/phobia-safe-gaming-hub/>
- **0 号已验证样板游戏**：[《为了吾王》（初代）— FTK-TargetEntityFilter](https://github.com/down1982/FTK-TargetEntityFilter)
- **开源协作模板底座**：[open-mod-template](https://github.com/down1982/open-mod-template)

## 三大核心支柱
1. **通用引擎适配器（`adapters/`）**
   - `adapters/unity-bepinex5/PhobiaSafe.Unity.Core/`：**完全游戏无关**的 BepInEx 5（`net35`）通用内核（零 `Assembly-CSharp` 依赖），提供 v2 规则包加载、双语本地化、3D 半透明几何占位体、2D 纹理/头像替换、UI 文本脱敏及可选通用场景兜底守卫。
   - 预留 `adapters/unreal-ue4ss/` 与 `adapters/godot/` 路线图。
2. **标准化规则包规范（`spec/` 与 `rule-packs/`）**
   - 统一的 JSON Schema v2 规范（`spec/rule-pack.schema.json`），支持跨引擎、跨游戏复用。
   - 所有游戏内部实体 ID 与资源前缀均严格隔离于 `rule-packs/<game-id>/<category>.rules.json`。
3. **零接触双语静态门户（`portal/` 与 `catalog/`）**
   - 零构建依赖、温和护眼的静态 HTML/CSS/JS 站点，支持实时 `EN / 中文` 切换、纯几何矢量抽象类别徽章、游戏检索与一键下载，以及基于 GitHub Issues 的匿名玩家许愿墙。

## 零接触公益伦理
- **全链路零敏感词与零触发图**：官网、源码、文档、配置与日志仅使用抽象类别代号（如 `Category-LR01`、`TargetEntity`）。
- **免患者审核机制**：玩家只需选择抽象类别并下载安装；所有资产扫描与实机验收交由 AI Agent 与无相关恐惧症的社区志愿者完成。
- **开源永久免费**：基于 [MIT License](LICENSE) 发布。

## 本地校验与构建
```powershell
powershell -ExecutionPolicy Bypass -File tools/validate-platform.ps1
```
如需在本地编译 Unity 通用内核（先在 `Directory.Build.props.user` 指定任意安装有 BepInEx 5 的 Unity Mono 游戏目录）：
```powershell
dotnet build adapters/unity-bepinex5/PhobiaSafe.Unity.Core/PhobiaSafe.Unity.Core.csproj -c Release
```

## 开源协议
基于 [MIT License](LICENSE) 开源发布。
