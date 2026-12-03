using PKHeX.Core;

namespace PKVault.Core;

public class Dex4Service(SAV4 save) : DexGenService(save)
{
    private readonly LanguageID[] AllLanguages = [LanguageID.Japanese, LanguageID.English, LanguageID.French, LanguageID.Italian, LanguageID.German, LanguageID.Spanish];

    protected override DexItemForm GetDexItemForm(ushort species, bool isOwned, bool isOwnedShiny, byte form, Gender gender)
    {
        var pi = save.Personal.GetFormEntry(species, form);

        var forms = save.Dex.GetForms(species);

        var speciesSeen = save.Dex.GetSeen(species);
        var formSeen = forms.Where(f => speciesSeen && f != byte.MaxValue && f < forms.Length).Distinct().ToArray();

        var isCaught = isOwned || save.GetCaught(species);
        var isSeen = isCaught || (forms.Length > 0 ? formSeen.Contains(form) : speciesSeen);

        return new DexItemForm(
            Id: DexLoader.GetId(species, form, gender),
            Species: species,
            Form: form,
            Gender: gender,
            Types: GetTypes(pi),
            Abilities: GetAbilities(pi),
            AbilityHidden: GetAbilityHidden(pi),
            BaseStats: GetBaseStats(pi),
            IsSeen: isSeen,
            IsSeenShiny: isOwnedShiny,
            IsSeenAlpha: false,
            IsCaught: isCaught,
            IsOwned: isOwned,
            IsOwnedShiny: isOwnedShiny,
            IsOwnedGigantamax: false
        );
    }

    protected override IEnumerable<LanguageID> GetDexLanguages(ushort species)
    {
        return save.Dex.HasLanguage(species)
            ? AllLanguages.Where((_, i) => save.Dex.GetLanguageBitIndex(species, i))
            : [];
    }

    public override async Task EnableSpeciesForm(EnableSpeciesFormPayload payload)
    {
        if (!save.Personal.IsPresentInGame(payload.Species, payload.Form))
            return;

        var dex = save.Dex;
        var species = payload.Species;
        var pi = save.Personal[species];

        if (payload.IsCaught)
            dex.SetCaught(species, true);

        if (payload.IsSeen)
        {
            dex.SetSeen(species, true);
            dex.SetSeenGenderNeither(species);

            // if (LB_Gender.Items.Count != 0)
            // {
            // var femaleFirst = LB_Gender.Items[0].ToString() == FEMALE;
            var femaleFirst = pi.Gender == PersonalInfo.RatioMagicFemale || dex.GetSeenGenderFirst(species) == 1;
            var firstGender = femaleFirst ? (byte)1 : (byte)0;
            dex.SetSeenGenderNewFlag(species, firstGender);
            if (pi.IsDualGender)
                dex.SetSeenGenderSecond(species, firstGender ^ 1);
            // }

            if (dex.HasLanguage(species))
            {
                // var langCount = 6;
                var safeLanguages = payload.Languages.Where(AllLanguages.Contains);
                if (!safeLanguages.Any())
                {
                    safeLanguages = [GetSaveLanguage()];
                }

                foreach (var lang in safeLanguages)
                {
                    var langIndex = AllLanguages.IndexOf(lang);
                    dex.SetLanguageBitIndex(species, langIndex, true);
                }
            }

            var forms = dex.GetForms(species);
            if (forms.Length != 0)
            {
                string[] formNames = GetFormNames4Dex(species);

                var FORM_NONE = byte.MaxValue;

                // var items = LB_Form.Items;
                var items = forms
                    .Where(z => z != FORM_NONE && z < forms.Length).Distinct()
                    .Select((_, i) => formNames[forms[i]]).ToList();

                Span<byte> arr = stackalloc byte[items.Count];
                for (int i = 0; i < items.Count; i++)
                    arr[i] = (byte)formNames.IndexOf(items[i]); // shouldn't ever fail

                dex.SetForms(species, arr);
            }

        }
    }

    private static string[] GetFormNames4Dex(ushort species)
    {
        string[] formNames = FormConverter.GetFormList(species, GameInfo.Strings.types, GameInfo.Strings.forms, EntityContext.Gen4);
        if (species == (int)Species.Pichu)
            formNames = [Zukan4.MALE, Zukan4.FEMALE, formNames[1]]; // Spiky
        return formNames;
    }
}
