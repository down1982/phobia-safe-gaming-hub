using System.Collections.Generic;

namespace PhobiaSafe.Unity.Core.Rules
{
    public sealed class UniversalRulePack
    {
        public int SchemaVersion { get; set; }
        public string GameId { get; set; }
        public string CategoryCode { get; set; }
        public string PackVersion { get; set; }
        public string VerificationStatus { get; set; }

        public List<string> CoreEntityIds { get; } = new List<string>();
        public List<string> ExtendedEntityIds { get; } = new List<string>();
        public List<string> ThemedEntityIds { get; } = new List<string>();
        public List<string> AssetNameTokens { get; } = new List<string>();
        public List<string> ExtendedAssetNameTokens { get; } = new List<string>();
        public List<string> TextureNameTokens { get; } = new List<string>();
        public List<string> TextKeys { get; } = new List<string>();
        public List<string> DialoguePortraitIds { get; } = new List<string>();
    }
}
