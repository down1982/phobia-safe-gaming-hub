using System;
using PhobiaSafe.Unity.Core.Config;
using UnityEngine;
using UnityEngine.Rendering;

namespace PhobiaSafe.Unity.Core.Visuals
{
    public sealed class PlaceholderMarker : MonoBehaviour
    {
    }

    public sealed class PlaceholderGeometryService
    {
        public const string PlaceholderObjectName = "PhobiaSafe_Placeholder";

        private readonly UniversalModConfig _config;
        private Material _cachedMaterial;

        public PlaceholderGeometryService(UniversalModConfig config)
        {
            _config = config;
        }

        public void ApplyVisualReplacement(GameObject targetRoot)
        {
            if (targetRoot == null || !_config.Enabled.Value) return;

            try
            {
                Bounds combinedBounds;
                bool hasBounds = DisableOriginalVisuals(targetRoot, out combinedBounds);
                EnsurePlaceholderGeometry(targetRoot, combinedBounds, hasBounds);
            }
            catch
            {
                // Fail-safe: never crash game loop
            }
        }

        public void ReapplyHiddenState(GameObject targetRoot)
        {
            if (targetRoot == null || !_config.Enabled.Value) return;

            try
            {
                Bounds unused;
                DisableOriginalVisuals(targetRoot, out unused);

                Transform existing = targetRoot.transform.Find(PlaceholderObjectName);
                if (existing != null)
                {
                    Renderer r = existing.GetComponent<Renderer>();
                    if (r != null) r.enabled = true;
                }
            }
            catch
            {
                // Fail-safe
            }
        }

        public static bool IsPartOfPlaceholder(Transform t)
        {
            Transform cur = t;
            while (cur != null)
            {
                if (cur.name == PlaceholderObjectName || cur.GetComponent<PlaceholderMarker>() != null)
                {
                    return true;
                }
                cur = cur.parent;
            }
            return false;
        }

        private static bool DisableOriginalVisuals(GameObject root, out Bounds bounds)
        {
            bounds = new Bounds(root.transform.position, Vector3.zero);
            bool hasBounds = false;

            Renderer[] renderers = root.GetComponentsInChildren<Renderer>(true);
            for (int i = 0; i < renderers.Length; i++)
            {
                Renderer r = renderers[i];
                if (r == null || IsPartOfPlaceholder(r.transform)) continue;

                if (r is MeshRenderer || r is SkinnedMeshRenderer)
                {
                    Bounds rb = r.bounds;
                    if (rb.size.sqrMagnitude > 0.0001f)
                    {
                        if (!hasBounds)
                        {
                            bounds = rb;
                            hasBounds = true;
                        }
                        else
                        {
                            bounds.Encapsulate(rb);
                        }
                    }
                }

                r.enabled = false;
            }

            ParticleSystem[] particles = root.GetComponentsInChildren<ParticleSystem>(true);
            for (int i = 0; i < particles.Length; i++)
            {
                ParticleSystem ps = particles[i];
                if (ps == null || IsPartOfPlaceholder(ps.transform)) continue;
                ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            }

            return hasBounds;
        }

        private void EnsurePlaceholderGeometry(GameObject targetRoot, Bounds originalBounds, bool hasBounds)
        {
            Transform existing = targetRoot.transform.Find(PlaceholderObjectName);
            GameObject placeholder;

            if (existing != null)
            {
                placeholder = existing.gameObject;
                placeholder.SetActive(true);
                Renderer existingRenderer = placeholder.GetComponent<Renderer>();
                if (existingRenderer != null)
                {
                    existingRenderer.enabled = true;
                    existingRenderer.sharedMaterial = GetOrCreateMaterial();
                }
                return;
            }

            PrimitiveType primitiveType = ParsePrimitiveType(_config.PlaceholderShape.Value);
            placeholder = GameObject.CreatePrimitive(primitiveType);
            placeholder.name = PlaceholderObjectName;
            placeholder.layer = targetRoot.layer;
            placeholder.AddComponent<PlaceholderMarker>();

            // Destroy primitive collider so original game colliders & targeting remain untouched
            Collider col = placeholder.GetComponent<Collider>();
            if (col != null) UnityEngine.Object.Destroy(col);

            placeholder.transform.SetParent(targetRoot.transform, false);

            float scaleMult = Mathf.Clamp(_config.PlaceholderScale.Value, 0.25f, 3.0f);
            float height = 1.25f;
            float radius = 0.55f;

            if (hasBounds)
            {
                Vector3 lossy = targetRoot.transform.lossyScale;
                float sy = Mathf.Max(0.01f, Mathf.Abs(lossy.y));
                float sxz = Mathf.Max(0.01f, (Mathf.Abs(lossy.x) + Mathf.Abs(lossy.z)) * 0.5f);

                height = Mathf.Clamp(originalBounds.size.y / sy, 0.6f, 2.4f);
                radius = Mathf.Clamp(Mathf.Max(originalBounds.size.x, originalBounds.size.z) / sxz, 0.45f, 1.4f);
            }

            if (primitiveType == PrimitiveType.Capsule || primitiveType == PrimitiveType.Cylinder)
            {
                placeholder.transform.localScale = new Vector3(
                    radius * 0.75f * scaleMult,
                    height * 0.5f * scaleMult,
                    radius * 0.75f * scaleMult);
                placeholder.transform.localPosition = new Vector3(0f, height * 0.5f * scaleMult, 0f);
            }
            else
            {
                float diameter = Mathf.Clamp((height + radius) * 0.5f, 0.6f, 1.8f) * scaleMult;
                placeholder.transform.localScale = new Vector3(diameter * 0.85f, height * 0.85f * scaleMult, diameter * 0.85f);
                placeholder.transform.localPosition = new Vector3(0f, height * 0.45f * scaleMult, 0f);
            }

            placeholder.transform.localRotation = Quaternion.identity;

            Renderer renderer = placeholder.GetComponent<Renderer>();
            if (renderer != null)
            {
                renderer.sharedMaterial = GetOrCreateMaterial();
                renderer.shadowCastingMode = ShadowCastingMode.Off;
                renderer.receiveShadows = false;
                renderer.enabled = true;
            }
        }

        private Material GetOrCreateMaterial()
        {
            if (_cachedMaterial != null) return _cachedMaterial;

            Color color;
            if (!ColorUtility.TryParseHtmlString(_config.PlaceholderColorHex.Value, out color))
            {
                color = new Color(0.50f, 0.70f, 0.84f, 1f);
            }
            color.a = Mathf.Clamp(_config.PlaceholderOpacity.Value, 0.1f, 1.0f);

            Shader shader = Shader.Find("Standard");
            if (shader != null)
            {
                Material mat = new Material(shader);
                mat.color = color;
                mat.SetFloat("_Mode", 2f); // Fade
                mat.SetInt("_SrcBlend", (int)BlendMode.SrcAlpha);
                mat.SetInt("_DstBlend", (int)BlendMode.OneMinusSrcAlpha);
                mat.SetInt("_ZWrite", 0);
                mat.DisableKeyword("_ALPHATEST_ON");
                mat.EnableKeyword("_ALPHABLEND_ON");
                mat.DisableKeyword("_ALPHAPREMULTIPLY_ON");
                mat.renderQueue = 3000;
                mat.SetFloat("_Glossiness", 0.2f);
                mat.SetFloat("_Metallic", 0.0f);
                _cachedMaterial = mat;
                return _cachedMaterial;
            }

            string[] fallbacks =
            {
                "Legacy Shaders/Transparent/Diffuse",
                "Sprites/Default",
                "UI/Default",
                "Unlit/Color"
            };

            for (int i = 0; i < fallbacks.Length; i++)
            {
                Shader fb = Shader.Find(fallbacks[i]);
                if (fb != null)
                {
                    Material mat = new Material(fb);
                    mat.color = color;
                    _cachedMaterial = mat;
                    return _cachedMaterial;
                }
            }

            Material def = new Material(Shader.Find("Diffuse"));
            def.color = color;
            _cachedMaterial = def;
            return _cachedMaterial;
        }

        private static PrimitiveType ParsePrimitiveType(string shapeName)
        {
            if (string.IsNullOrEmpty(shapeName)) return PrimitiveType.Capsule;
            string norm = shapeName.Trim();
            if (string.Equals(norm, "Cube", StringComparison.OrdinalIgnoreCase)) return PrimitiveType.Cube;
            if (string.Equals(norm, "Sphere", StringComparison.OrdinalIgnoreCase)) return PrimitiveType.Sphere;
            if (string.Equals(norm, "Cylinder", StringComparison.OrdinalIgnoreCase)) return PrimitiveType.Cylinder;
            return PrimitiveType.Capsule;
        }
    }
}
