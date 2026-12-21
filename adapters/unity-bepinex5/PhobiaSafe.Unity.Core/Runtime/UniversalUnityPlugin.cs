using System;
using System.IO;
using BepInEx;
using BepInEx.Logging;
using PhobiaSafe.Unity.Core.Config;
using PhobiaSafe.Unity.Core.Localization;
using PhobiaSafe.Unity.Core.Rules;
using PhobiaSafe.Unity.Core.Text;
using PhobiaSafe.Unity.Core.Visuals;
using UnityEngine;

namespace PhobiaSafe.Unity.Core.Runtime
{
    [BepInPlugin(PluginGuid, PluginName, PluginVersion)]
    public sealed class UniversalUnityPlugin : BaseUnityPlugin
    {
        public const string PluginGuid = "org.phobiasafe.unity.core";
        public const string PluginName = "Phobia-Safe Unity Core";
        public const string PluginVersion = "0.1.0";

        public static ManualLogSource Log { get; private set; }
        public static UniversalModConfig ModCfg { get; private set; }
        public static LocalizationManager L10n { get; private set; }
        public static RulePackRepository Rules { get; private set; }
        public static PlaceholderGeometryService Geometry { get; private set; }
        public static PlaceholderTextureService Textures { get; private set; }
        public static TextSanitizerService TextSanitizer { get; private set; }

        private void Awake()
        {
            Log = Logger;
            try
            {
                string pluginDir = Path.GetDirectoryName(Info.Location) ?? Paths.PluginPath;
                string localesDir = Path.Combine(pluginDir, "locales");
                string rulesDir = Path.Combine(pluginDir, "rules");

                LocalizationManager l10n;
                ModCfg = new UniversalModConfig(Config, localesDir, out l10n);
                L10n = l10n;

                Rules = new RulePackRepository(ModCfg, rulesDir);
                Geometry = new PlaceholderGeometryService(ModCfg);
                Textures = new PlaceholderTextureService(ModCfg);
                TextSanitizer = new TextSanitizerService(Rules);

                if (Rules.LoadedPackCount == 0)
                {
                    Log.LogInfo(L10n.Format("unity.log.no_rules", rulesDir));
                }

                if (ModCfg.EnableGenericSceneFallback.Value)
                {
                    GameObject host = new GameObject("PhobiaSafe_SceneGuardian");
                    DontDestroyOnLoad(host);
                    GenericSceneGuardian guardian = host.AddComponent<GenericSceneGuardian>();
                    guardian.Initialize(ModCfg, Rules, Geometry, Textures);
                    Log.LogInfo(L10n.Format("unity.log.fallback_started", ModCfg.SceneSweepIntervalSeconds.Value));
                }

                Log.LogInfo(L10n.Format(
                    "unity.log.loaded",
                    L10n.Get("unity.mod.name"),
                    PluginVersion,
                    L10n.ActiveLocale,
                    ModCfg.Enabled.Value,
                    Rules.LoadedPackCount,
                    Rules.EntityRuleCount,
                    Rules.AssetTokenCount,
                    Rules.TextureTokenCount,
                    Rules.TextKeyCount,
                    ModCfg.EnableGenericSceneFallback.Value));
            }
            catch (Exception ex)
            {
                Log.LogError("Failed to initialize " + PluginName + ": " + ex.Message);
            }
        }
    }
}
