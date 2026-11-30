using PKHeX.Core;

namespace IrisVault.Core;

public abstract class DexGenService(SaveFile save) //where Save : SaveFile
{
    public virtual async Task<bool> UpdateDexWithSave(Dictionary<ushort, Dictionary<uint, DexItemDTO>> dex, StaticSpeciesData staticSpecies, HashSet<ushort>? speciesSet)
    {
        // var logtime = log.Time($"Update Dex with save {save.ID32} (save-type={save.GetType().Name}) (max-species={save.MaxSpeciesID})");

        var pkmBySpecies = new Dictionary<ushort, List<ImmutablePKM>>();

        save.GetAllPKM()
            .Select(pkm => new ImmutablePKM(pkm)).ToList()
            .ForEach(pkm =>
            {
                if (pkm.IsEgg)
                {
                    return;
                }

                if (speciesSet != null && !speciesSet.Contains(pkm.Species))
                {
                    return;
                }

                pkmBySpecies.TryGetValue(pkm.Species, out var pkmList);
                if (pkmList == null)
                {
                    pkmList ??= [];
                    pkmBySpecies.TryAdd(pkm.Species, pkmList);
                }
                pkmList.Add(pkm);
            });

        // var pkmLoader = StorageService.memoryLoader.loaders.pkmLoader;
        // var saveLoader = StorageService.memoryLoader.loaders.saveLoadersDict[save.ID32];

        // List<Task> tasks = [];

        for (ushort species = 1; species < save.MaxSpeciesID + 1; species++)
        {
            if (speciesSet != null && !speciesSet.Contains(species))
            {
                continue;
            }

            pkmBySpecies.TryGetValue(species, out var pkmList);
            var item = CreateDexItem(species, pkmList ?? [], staticSpecies);
            if (!dex.TryGetValue(species, out var arr))
            {
                arr = [];
                dex.Add(species, arr);
            }
            arr[new SaveWrapper(save).Id] = item;
        }

        // logtime();

        return true;
    }

    private DexItemDTO CreateDexItem(ushort species, List<ImmutablePKM> pkmList, StaticSpeciesData staticSpecies)
    {
        var forms = new List<DexItemForm>();

        // if (species == 201)
        // {
        //     log.LogInformation($"FOOOOOOOOOO {pi.FormCount} {save.ID32} {save.Generation} {foo.Length}");
        // }
        // var strings = GameInfo.GetStrings(SettingsService.AppSettings.GetSafeLanguage());
        // var formList = FormConverter.GetFormList(species, strings.types, strings.forms, GameInfo.GenderSymbolUnicode, save.Context);

        var speciesData = staticSpecies[species];
        var staticForms = speciesData.Forms[(byte)save.Context];

        for (byte form = 0; form < staticForms.Length; form++)
        {
            var pi = save.Personal.GetFormEntry(species, form);

            List<Gender> getGenders()
            {
                if (pi.OnlyMale)
                {
                    return [Gender.Male];
                }

                if (pi.OnlyFemale)
                {
                    return [Gender.Female];
                }

                if (pi.Genderless)
                {
                    return [Gender.Genderless];
                }

                return [Gender.Male, Gender.Female];
            }

            getGenders().ForEach(gender =>
            {
                var ownedPkms = pkmList.FindAll(pkm =>
                {
                    if (pkm.Gender != gender)
                    {
                        return false;
                    }

                    return pkm.Form == form;
                });
                var isOwned = ownedPkms.Count > 0;
                var isOwnedShiny = ownedPkms.Any(pkm => pkm.IsShiny);
                var isOwnedAlpha = ownedPkms.Any(pkm => pkm.IsAlpha);

                var itemForm = GetDexItemFormComplete(species, isOwned, isOwnedShiny, isOwnedAlpha, form, gender, staticSpecies);
                forms.Add(itemForm);
            });
        }

        var languages = GetDexLanguages(species);
        if (!languages.Any())
        {
            languages = [GetSaveLanguage()];
        }

        return new DexItemDTO(
            Id: GetDexItemID(species),
            Species: species,
            SaveId: new SaveWrapper(save).Id,
            Forms: forms,
            Languages: [.. languages]
        );
    }

    protected string GetDexItemID(ushort species) => $"{species}_{new SaveWrapper(save).Id}";

    public List<byte> GetTypes(PersonalInfo pi) => GetTypes(save.Generation, pi);

    public static List<byte> GetTypes(byte generation, PersonalInfo pi)
    {
        byte[] types = [
            generation <= 2 ? GetG12Type(pi.Type1) : pi.Type1,
            generation <= 2 ? GetG12Type(pi.Type2) : pi.Type2
        ];

        return [.. types.Distinct().Select(GetType)];
    }

    public static byte GetType(byte type) => (byte)(type + 1);

    private static byte GetG12Type(byte type)
    {
        return type switch
        {
            7 => 6,
            8 => 7,
            9 => 8,
            20 => 9,
            21 => 10,
            22 => 11,
            23 => 12,
            24 => 13,
            25 => 14,
            26 => 15,
            27 => 16,
            _ => type,
        };
    }

    protected int[] GetAbilities(PersonalInfo pi)
    {
        Span<int> abilities = stackalloc int[pi.AbilityCount];
        pi.GetAbilities(abilities);
        return [.. abilities.ToArray().Distinct()];
    }

    protected int GetAbilityHidden(PersonalInfo pi)
    {
        if (pi is IPersonalAbility12H pih && pih.AbilityH != pih.Ability1)
            return pih.AbilityH;
        return 0;
    }

    protected int[] GetBaseStats(PersonalInfo pi)
    {
        return [
            pi.GetBaseStatValue(0),
            pi.GetBaseStatValue(1),
            pi.GetBaseStatValue(2),
            pi.GetBaseStatValue(4),
            pi.GetBaseStatValue(5),
            pi.GetBaseStatValue(3),
        ];
    }

    public DexItemForm GetDexItemFormComplete(ushort species, bool isOwned, bool isOwnedShiny, bool isOwnedAlpha, byte form, Gender gender, StaticSpeciesData staticSpecies)
    {
        var value = GetDexItemForm(species, isOwned, isOwnedShiny, form, gender);

        var speciesData = staticSpecies[species];
        var staticForms = speciesData.Forms[(byte)save.Context];
        var isBattleOnly = form < staticForms.Length && staticForms[form].IsBattleOnly;

        if (isBattleOnly)
            value = value with
            {
                IsCaught = false,
                IsOwned = false,
                IsOwnedShiny = false,
                IsSeenAlpha = false,
            };

        return value with
        {
            Context = save.Context,
            Generation = save.Generation,
            IsSeenAlpha = value.IsSeenAlpha || isOwnedAlpha,
        };
    }

    protected LanguageID GetSaveLanguage()
    {
        if (save is ILangDeviantSave savLangDeviant)
        {
            if (savLangDeviant.Japanese) return LanguageID.Japanese;
            if (savLangDeviant.Korean) return LanguageID.Korean;
        }

        return (LanguageID)save.Language;
    }

    protected abstract DexItemForm GetDexItemForm(ushort species, bool isOwned, bool isOwnedShiny, byte form, Gender gender);

    protected abstract IEnumerable<LanguageID> GetDexLanguages(ushort species);

    public abstract Task EnableSpeciesForm(EnableSpeciesFormPayload payload);
}

public record EnableSpeciesFormPayload(ushort Species, byte Form, Gender Gender, bool IsSeen, bool IsSeenShiny, bool IsSeenAlpha, bool IsOwnedGigantamax, bool IsCaught, LanguageID[] Languages);
