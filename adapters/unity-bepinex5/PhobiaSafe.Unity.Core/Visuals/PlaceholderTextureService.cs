using System;
using PhobiaSafe.Unity.Core.Config;
using UnityEngine;
using UnityEngine.UI;

namespace PhobiaSafe.Unity.Core.Visuals
{
    public sealed class PlaceholderTextureService
    {
        private readonly UniversalModConfig _config;
        private Texture2D _cachedTexture;
        private Sprite _cachedSprite;

        public PlaceholderTextureService(UniversalModConfig config)
        {
            _config = config;
        }

        public Texture2D GetOrCreateSolidTexture()
        {
            if (_cachedTexture != null) return _cachedTexture;

            Texture2D tex = new Texture2D(64, 64, TextureFormat.ARGB32, false);
            tex.name = "PhobiaSafe_NeutralTexture";
            tex.wrapMode = TextureWrapMode.Clamp;
            FillSolidWithBorder(tex, ParsePortraitColor());
            _cachedTexture = tex;
            return _cachedTexture;
        }

        public Sprite GetOrCreateSolidSprite()
        {
            if (_cachedSprite != null) return _cachedSprite;

            Texture2D tex = GetOrCreateSolidTexture();
            _cachedSprite = Sprite.Create(
                tex,
                new Rect(0f, 0f, tex.width, tex.height),
                new Vector2(0.5f, 0.5f));
            _cachedSprite.name = "PhobiaSafe_NeutralSprite";
            return _cachedSprite;
        }

        public void FillTargetTexture(Texture2D dest, Texture preferredSource)
        {
            if (dest == null) return;

            try
            {
                if (preferredSource != null && TryBlitIntoTexture(preferredSource, dest))
                {
                    return;
                }
                FillSolidWithBorder(dest, ParsePortraitColor());
            }
            catch
            {
                // Fail-safe
            }
        }

        public void ApplyToRawImage(RawImage rawImage)
        {
            if (rawImage == null) return;
            rawImage.texture = GetOrCreateSolidTexture();
        }

        public void ApplyToImage(Image image)
        {
            if (image == null) return;
            image.sprite = GetOrCreateSolidSprite();
        }

        private static bool TryBlitIntoTexture(Texture source, Texture2D dest)
        {
            if (source == null || dest == null || dest.width <= 0 || dest.height <= 0) return false;

            RenderTexture prevActive = RenderTexture.active;
            RenderTexture rt = null;
            try
            {
                rt = RenderTexture.GetTemporary(dest.width, dest.height, 0, RenderTextureFormat.ARGB32);
                Graphics.Blit(source, rt);
                RenderTexture.active = rt;
                dest.ReadPixels(new Rect(0f, 0f, dest.width, dest.height), 0, 0);
                dest.Apply(false, false);
                return true;
            }
            catch
            {
                return false;
            }
            finally
            {
                RenderTexture.active = prevActive;
                if (rt != null) RenderTexture.ReleaseTemporary(rt);
            }
        }

        private Color ParsePortraitColor()
        {
            Color color;
            if (!ColorUtility.TryParseHtmlString(_config.PortraitColorHex.Value, out color))
            {
                color = new Color(0.36f, 0.43f, 0.49f, 1f);
            }
            color.a = 1f;
            return color;
        }

        private static void FillSolidWithBorder(Texture2D tex, Color baseColor)
        {
            int w = tex.width;
            int h = tex.height;
            if (w <= 0 || h <= 0) return;

            Color32 fill = baseColor;
            Color32 border = new Color(
                Mathf.Clamp01(baseColor.r * 0.72f),
                Mathf.Clamp01(baseColor.g * 0.72f),
                Mathf.Clamp01(baseColor.b * 0.72f),
                1f);

            int borderWidth = Math.Max(1, Math.Min(w, h) / 16);
            Color32[] pixels = new Color32[w * h];
            for (int y = 0; y < h; y++)
            {
                bool isBorderY = y < borderWidth || y >= h - borderWidth;
                int rowOffset = y * w;
                for (int x = 0; x < w; x++)
                {
                    bool isBorderX = x < borderWidth || x >= w - borderWidth;
                    pixels[rowOffset + x] = (isBorderX || isBorderY) ? border : fill;
                }
            }

            tex.SetPixels32(pixels);
            tex.Apply(false, false);
        }
    }
}
