using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;
using PhobiaSafe.Unity.Core.Config;
using PhobiaSafe.Unity.Core.Json;

namespace PhobiaSafe.Unity.Core.Rules
{
    public sealed class RulePackRepository
    {
        private readonly UniversalModConfig _config;
        private readonly List<UniversalRulePack> _loadedPacks = new List<UniversalRulePack>();

        private readonly HashSet<string> _entityIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        private readonly List<string> _assetTokens = new List<string>();
        private readonly List<string> _textureTokens = new List<string>();
        private readonly HashSet<string> _textKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        private readonly HashSet<string> _dialoguePortraitIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        private readonly Dictionary<string, string> _sanitizedTags = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        public int LoadedPackCount => _loadedPacks.Count;
        public int EntityRuleCount => _entityIds.Count;
        public int AssetTokenCount => _assetTokens.Count;
        public int TextureTokenCount => _textureTokens.Count;
        public int TextKeyCount => _textKeys.Count;

        public RulePackRepository(UniversalModConfig config, string rulesDir)
        {
            _config = config;
            LoadFromDirectory(rulesDir);
            RebuildIndices();
        }

        public void Reload(string rulesDir)
        {
            LoadFromDirectory(rulesDir);
            RebuildIndices();
        }

        public bool IsEntityFiltered(string entityId)
        {
            if (!_config.Enabled.Value || string.IsNullOrEmpty(entityId)) return false;
            return _entityIds.Contains(entityId.Trim());
        }

        public bool IsAssetNameFiltered(string assetName)
        {
            if (!_config.Enabled.Value || string.IsNullOrEmpty(assetName)) return false;

            string clean = assetName.Replace("(Clone)", string.Empty).Trim();
            for (int i = 0; i < _assetTokens.Count; i++)
            {
                string tok = _assetTokens[i];
                if (!string.IsNullOrEmpty(tok) &&
                    clean.IndexOf(tok, StringComparison.OrdinalIgnoreCase) >= 0)
                {
                    return true;
                }
            }
            return false;
        }

        public bool IsTextureNameFiltered(string textureName)
        {
            if (!_config.Enabled.Value || string.IsNullOrEmpty(textureName)) return false;

            string clean = textureName.Trim();
            for (int i = 0; i < _textureTokens.Count; i++)
            {
                string tok = _textureTokens[i];
                if (!string.IsNullOrEmpty(tok) &&
                    clean.IndexOf(tok, StringComparison.OrdinalIgnoreCase) >= 0)
                {
                    return true;
                }
            }
            return false;
        }

        public bool IsTextKeyFiltered(string textKey)
        {
            if (!_config.Enabled.Value || string.IsNullOrEmpty(textKey)) return false;
            return _textKeys.Contains(textKey.Trim());
        }

        public bool IsDialoguePortraitFiltered(string portraitId)
        {
            if (!_config.Enabled.Value || string.IsNullOrEmpty(portraitId)) return false;
            return _dialoguePortraitIds.Contains(portraitId.Trim());
        }

        public string GetSanitizedTag(string rawKey)
        {
            if (string.IsNullOrEmpty(rawKey)) return "FilteredUnit#0";

            string tag;
            if (_sanitizedTags.TryGetValue(rawKey.Trim(), out tag))
            {
                return tag;
            }
            return "FilteredUnit";
        }

        private void LoadFromDirectory(string rulesDir)
        {
            _loadedPacks.Clear();
            if (string.IsNullOrEmpty(rulesDir) || !Directory.Exists(rulesDir)) return;

            string[] files = Directory.GetFiles(rulesDir, "*.rules.json", SearchOption.AllDirectories);
            Array.Sort(files, StringComparer.OrdinalIgnoreCase);

            for (int i = 0; i < files.Length; i++)
            {
                try
                {
                    string json = File.ReadAllText(files[i], Encoding.UTF8);
                    var map = LightweightJson.ParseObject(json);
                    var pack = new UniversalRulePack
                    {
                        SchemaVersion = ParseInt(map, "schemaVersion", 2),
                        GameId = ParseString(map, "gameId"),
                        CategoryCode = ParseString(map, "categoryCode"),
                        PackVersion = ParseString(map, "packVersion"),
                        VerificationStatus = ParseString(map, "verificationStatus")
                    };

                    CopyArray(map, "coreEntityIds", pack.CoreEntityIds);
                    CopyArray(map, "extendedEntityIds", pack.ExtendedEntityIds);
                    CopyArray(map, "themedEntityIds", pack.ThemedEntityIds);
                    CopyArray(map, "assetNameTokens", pack.AssetNameTokens);
                    CopyArray(map, "extendedAssetNameTokens", pack.ExtendedAssetNameTokens);
                    CopyArray(map, "textureNameTokens", pack.TextureNameTokens);
                    CopyArray(map, "textKeys", pack.TextKeys);
                    CopyArray(map, "dialoguePortraitIds", pack.DialoguePortraitIds);

                    _loadedPacks.Add(pack);
                }
                catch
                {
                    // Skip malformed rule pack without crashing the game
                }
            }
        }

        private void RebuildIndices()
        {
            _entityIds.Clear();
            _assetTokens.Clear();
            _textureTokens.Clear();
            _textKeys.Clear();
            _dialoguePortraitIds.Clear();
            _sanitizedTags.Clear();

            HashSet<string> enabledCats = ParseCategoryFilter(_config.EnabledCategories.Value);
            bool enableAll = enabledCats.Count == 0 || enabledCats.Contains("*");

            for (int p = 0; p < _loadedPacks.Count; p++)
            {
                UniversalRulePack pack = _loadedPacks[p];
                if (pack == null) continue;

                if (!enableAll && !string.IsNullOrEmpty(pack.CategoryCode) &&
                    !enabledCats.Contains(pack.CategoryCode.Trim()))
                {
                    continue;
                }

                AddUnique(_entityIds, pack.CoreEntityIds);
                AddUniqueList(_assetTokens, pack.AssetNameTokens);
                AddUniqueList(_textureTokens, pack.TextureNameTokens);
                AddUnique(_textKeys, pack.TextKeys);
                AddUnique(_dialoguePortraitIds, pack.DialoguePortraitIds);

                if (_config.IncludeExtendedGroup.Value)
                {
                    AddUnique(_entityIds, pack.ExtendedEntityIds);
                    AddUniqueList(_assetTokens, pack.ExtendedAssetNameTokens);
                }

                if (_config.IncludeThemedGroup.Value)
                {
                    AddUnique(_entityIds, pack.ThemedEntityIds);
                }
            }

            foreach (string testTok in ParseCsv(_config.CustomTestAssetTokens.Value))
            {
                if (!ContainsIgnoreCase(_assetTokens, testTok))
                {
                    _assetTokens.Add(testTok);
                }
            }

            int idx = 1;
            foreach (string id in _entityIds)
            {
                _sanitizedTags[id] = "FilteredUnit#" + idx++;
            }
            for (int i = 0; i < _assetTokens.Count; i++)
            {
                string tok = _assetTokens[i];
                if (!_sanitizedTags.ContainsKey(tok))
                {
                    _sanitizedTags[tok] = "FilteredAsset#" + (i + 1);
                }
            }
        }

        private static HashSet<string> ParseCategoryFilter(string raw)
        {
            var set = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (string s in ParseCsv(raw))
            {
                set.Add(s);
            }
            return set;
        }

        private static List<string> ParseCsv(string raw)
        {
            var list = new List<string>();
            if (string.IsNullOrEmpty(raw)) return list;

            string[] parts = raw.Split(new[] { ',', ';', '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries);
            for (int i = 0; i < parts.Length; i++)
            {
                string trimmed = parts[i].Trim();
                if (trimmed.Length > 0) list.Add(trimmed);
            }
            return list;
        }

        private static void CopyArray(Dictionary<string, object> map, string key, List<string> dest)
        {
            object raw;
            if (!map.TryGetValue(key, out raw)) return;
            var list = raw as List<string>;
            if (list == null) return;

            for (int i = 0; i < list.Count; i++)
            {
                string s = list[i];
                if (!string.IsNullOrEmpty(s))
                {
                    string t = s.Trim();
                    if (t.Length > 0) dest.Add(t);
                }
            }
        }

        private static string ParseString(Dictionary<string, object> map, string key)
        {
            object raw;
            if (map.TryGetValue(key, out raw) && raw is string)
            {
                return (string)raw;
            }
            return string.Empty;
        }

        private static int ParseInt(Dictionary<string, object> map, string key, int fallback)
        {
            object raw;
            if (map.TryGetValue(key, out raw) && raw is string)
            {
                int v;
                if (int.TryParse((string)raw, NumberStyles.Integer, CultureInfo.InvariantCulture, out v))
                {
                    return v;
                }
            }
            return fallback;
        }

        private static void AddUnique(HashSet<string> set, List<string> items)
        {
            for (int i = 0; i < items.Count; i++)
            {
                set.Add(items[i]);
            }
        }

        private static void AddUniqueList(List<string> dest, List<string> items)
        {
            for (int i = 0; i < items.Count; i++)
            {
                if (!ContainsIgnoreCase(dest, items[i]))
                {
                    dest.Add(items[i]);
                }
            }
        }

        private static bool ContainsIgnoreCase(List<string> list, string value)
        {
            for (int i = 0; i < list.Count; i++)
            {
                if (string.Equals(list[i], value, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }
            return false;
        }
    }
}
