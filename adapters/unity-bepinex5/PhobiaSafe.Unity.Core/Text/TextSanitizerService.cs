using PhobiaSafe.Unity.Core.Rules;
using UnityEngine.UI;

namespace PhobiaSafe.Unity.Core.Text
{
    public sealed class TextSanitizerService
    {
        private const string NeutralLabel = "FilteredUnit";
        private readonly RulePackRepository _rules;

        public TextSanitizerService(RulePackRepository rules)
        {
            _rules = rules;
        }

        public string GetNeutralLabel(string key)
        {
            if (_rules == null || string.IsNullOrEmpty(key)) return NeutralLabel;
            return _rules.GetSanitizedTag(key);
        }

        public bool SanitizeTextComponent(UnityEngine.UI.Text textComponent, string textKey)
        {
            if (textComponent == null || _rules == null) return false;
            if (!_rules.IsTextKeyFiltered(textKey)) return false;

            textComponent.text = NeutralLabel;
            return true;
        }
    }
}
