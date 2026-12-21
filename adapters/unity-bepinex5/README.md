# Unity Mono Adapter (BepInEx 5)

`PhobiaSafe.Unity.Core` is a **100% game-agnostic** `.NET 3.5` BepInEx 5 library with zero `Assembly-CSharp.dll` dependency.

## Provided Services
- `UniversalRulePack` / `RulePackRepository`: Loads all `*.rules.json` (schema v2) files from `<PluginDir>/rules/`.
- `LocalizationManager`: Runtime `en-US` / `zh-CN` string loader.
- `PlaceholderGeometryService`: Disables original `Renderer` / `ParticleSystem` visuals while preserving `Animator` and `Collider` components, then spawns a soft translucent geometric primitive.
- `PlaceholderTextureService`: Generates solid neutral textures/sprites and blits fallback textures safely.
- `TextSanitizerService`: Replaces flagged UI `Text` entries with neutral identifiers.
- `GenericSceneGuardian`: Optional low-overhead fallback sweeper for Unity games without a custom Harmony adapter.

## Building Locally
Set `<GameDir>` in `Directory.Build.props.user` to any local Unity Mono BepInEx 5 installation and run:
```powershell
dotnet build adapters/unity-bepinex5/PhobiaSafe.Unity.Core/PhobiaSafe.Unity.Core.csproj -c Release
```
