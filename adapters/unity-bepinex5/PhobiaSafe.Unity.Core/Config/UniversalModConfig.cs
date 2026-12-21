using BepInEx.Configuration;
using PhobiaSafe.Unity.Core.Localization;

namespace PhobiaSafe.Unity.Core.Config
{
    public sealed class UniversalModConfig
    {
        public ConfigEntry<bool> Enabled { get; }
        public ConfigEntry<string> Language { get; }
        public ConfigEntry<string> EnabledCategories { get; }
        public ConfigEntry<bool> IncludeExtendedGroup { get; }
        public ConfigEntry<bool> IncludeThemedGroup { get; }
        public ConfigEntry<bool> VerboseLogging { get; }

        public ConfigEntry<string> PlaceholderShape { get; }
        public ConfigEntry<string> PlaceholderColorHex { get; }
        public ConfigEntry<float> PlaceholderOpacity { get; }
        public ConfigEntry<float> PlaceholderScale { get; }
        public ConfigEntry<string> PortraitColorHex { get; }

        public ConfigEntry<bool> EnableGenericSceneFallback { get; }
        public ConfigEntry<float> SceneSweepIntervalSeconds { get; }
        public ConfigEntry<string> CustomTestAssetTokens { get; }

        public UniversalModConfig(ConfigFile config, string localesDir, out LocalizationManager localization)
        {
            var bootstrap = new LocalizationManager(localesDir, "auto");
            Language = config.Bind("General", "Language", "auto", bootstrap.Get("unity.config.general.language.desc"));
            localization = new LocalizationManager(localesDir, Language.Value);

            Enabled = config.Bind("General", "Enabled", true, localization.Get("unity.config.general.enabled.desc"));
            EnabledCategories = config.Bind("General", "EnabledCategories", "*", localization.Get("unity.config.general.categories.desc"));
            IncludeExtendedGroup = config.Bind("General", "IncludeExtendedGroup", false, localization.Get("unity.config.general.include_extended.desc"));
            IncludeThemedGroup = config.Bind("General", "IncludeThemedGroup", false, localization.Get("unity.config.general.include_themed.desc"));
            VerboseLogging = config.Bind("General", "VerboseLogging", false, localization.Get("unity.config.general.verbose.desc"));

            PlaceholderShape = config.Bind("PlaceholderVisual", "Shape", "Capsule", localization.Get("unity.config.visual.shape.desc"));
            PlaceholderColorHex = config.Bind("PlaceholderVisual", "ColorHex", "#7FB3D5", localization.Get("unity.config.visual.color.desc"));
            PlaceholderOpacity = config.Bind("PlaceholderVisual", "Opacity", 0.72f, localization.Get("unity.config.visual.opacity.desc"));
            PlaceholderScale = config.Bind("PlaceholderVisual", "ScaleMultiplier", 1.0f, localization.Get("unity.config.visual.scale.desc"));
            PortraitColorHex = config.Bind("PlaceholderVisual", "PortraitColorHex", "#5D6D7E", localization.Get("unity.config.visual.portrait_color.desc"));

            EnableGenericSceneFallback = config.Bind("SceneFallback", "EnableGenericSceneFallback", true, localization.Get("unity.config.fallback.enabled.desc"));
            SceneSweepIntervalSeconds = config.Bind("SceneFallback", "SceneSweepIntervalSeconds", 2.0f, localization.Get("unity.config.fallback.interval.desc"));
            CustomTestAssetTokens = config.Bind("Testing", "CustomTestAssetTokens", string.Empty, localization.Get("unity.config.test.tokens.desc"));
        }
    }
}
