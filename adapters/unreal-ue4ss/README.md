# Unreal Engine Adapter Roadmap (UE4SS / Pak)

Status: **Planned**

This directory is reserved for the future Unreal Engine adapter consuming the exact same `spec/rule-pack.schema.json` (v2) rule packs (`assetNameTokens`, `textureNameTokens`, `textKeys`).

## Planned Approach
1. Lua/C++ runtime hooks via UE4SS to hide matching skeletal meshes / Niagara components and attach clean geometric placeholder static meshes.
2. Optional Pak-level asset override generator for static replacement without runtime hooking.
