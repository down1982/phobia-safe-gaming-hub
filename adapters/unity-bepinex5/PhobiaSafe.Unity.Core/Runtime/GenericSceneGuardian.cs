using System;
using System.Collections.Generic;
using PhobiaSafe.Unity.Core.Config;
using PhobiaSafe.Unity.Core.Rules;
using PhobiaSafe.Unity.Core.Visuals;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace PhobiaSafe.Unity.Core.Runtime
{
    /// <summary>
    /// Optional game-agnostic scene sweep fallback for Unity games that do not yet have
    /// a dedicated Harmony adapter. Safe to disable when a game-specific plugin owns hooking.
    /// </summary>
    public sealed class GenericSceneGuardian : MonoBehaviour
    {
        private UniversalModConfig _config;
        private RulePackRepository _rules;
        private PlaceholderGeometryService _geometry;
        private PlaceholderTextureService _textures;
        private float _nextSweepTime;
        private readonly HashSet<int> _loggedIds = new HashSet<int>();

        public void Initialize(
            UniversalModConfig config,
            RulePackRepository rules,
            PlaceholderGeometryService geometry,
            PlaceholderTextureService textures)
        {
            _config = config;
            _rules = rules;
            _geometry = geometry;
            _textures = textures;
            _nextSweepTime = 0f;
            SceneManager.sceneLoaded += OnSceneLoaded;
        }

        private void OnDestroy()
        {
            SceneManager.sceneLoaded -= OnSceneLoaded;
        }

        private void OnSceneLoaded(Scene scene, LoadSceneMode mode)
        {
            _nextSweepTime = Time.unscaledTime;
        }

        private void Update()
        {
            if (_config == null || !_config.Enabled.Value || !_config.EnableGenericSceneFallback.Value)
            {
                return;
            }

            if (Time.unscaledTime < _nextSweepTime) return;
            float interval = Mathf.Clamp(_config.SceneSweepIntervalSeconds.Value, 0.5f, 15.0f);
            _nextSweepTime = Time.unscaledTime + interval;

            SweepActiveScene();
        }

        private void SweepActiveScene()
        {
            try
            {
                Renderer[] renderers = FindObjectsOfType<Renderer>();
                for (int i = 0; i < renderers.Length; i++)
                {
                    Renderer r = renderers[i];
                    if (r == null || !r.enabled || PlaceholderGeometryService.IsPartOfPlaceholder(r.transform))
                    {
                        continue;
                    }

                    GameObject go = r.gameObject;
                    if (_rules.IsAssetNameFiltered(go.name))
                    {
                        _geometry.ApplyVisualReplacement(go);
                        LogOnce(go.GetInstanceID(), go.name);
                        continue;
                    }

                    Material mat = r.sharedMaterial;
                    if (mat != null && mat.mainTexture != null && _rules.IsTextureNameFiltered(mat.mainTexture.name))
                    {
                        _geometry.ApplyVisualReplacement(go);
                        LogOnce(go.GetInstanceID(), mat.mainTexture.name);
                    }
                }

                RawImage[] rawImages = FindObjectsOfType<RawImage>();
                for (int i = 0; i < rawImages.Length; i++)
                {
                    RawImage ri = rawImages[i];
                    if (ri == null || ri.texture == null) continue;
                    if (_rules.IsTextureNameFiltered(ri.texture.name))
                    {
                        _textures.ApplyToRawImage(ri);
                    }
                }

                Image[] images = FindObjectsOfType<Image>();
                for (int i = 0; i < images.Length; i++)
                {
                    Image img = images[i];
                    if (img == null || img.sprite == null) continue;
                    if (_rules.IsTextureNameFiltered(img.sprite.name))
                    {
                        _textures.ApplyToImage(img);
                    }
                }
            }
            catch
            {
                // Keep scene sweep completely non-fatal
            }
        }

        private void LogOnce(int instanceId, string rawKey)
        {
            if (!_config.VerboseLogging.Value || _loggedIds.Contains(instanceId)) return;
            _loggedIds.Add(instanceId);

            if (UniversalUnityPlugin.L10n != null)
            {
                UniversalUnityPlugin.Log?.LogInfo(UniversalUnityPlugin.L10n.Format(
                    "unity.log.replaced_object",
                    _rules.GetSanitizedTag(rawKey)));
            }
        }
    }
}
