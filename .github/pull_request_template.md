## Summary / 变更摘要
- 

## Platform Hygiene Checklist / 平台规范自检
- [ ] `adapters/unity-bepinex5/PhobiaSafe.Unity.Core/` stays 100% game-agnostic (zero `Assembly-CSharp.dll` dependency).
- [ ] Any new or modified rule pack conforms to `spec/rule-pack.schema.json` (`schemaVersion: 2`) and lives strictly inside `rule-packs/`.
- [ ] `locales/en-US.json` and `locales/zh-CN.json` maintain 100% key and placeholder parity.
- [ ] Zero sensitive trigger names, images, or physical descriptions appear anywhere outside `rule-packs/`.
- [ ] Zero copyrighted game assemblies committed.
- [ ] Ran `tools/validate-platform.ps1` and all checks passed.
