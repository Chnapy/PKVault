using PKHeX.Core;

namespace IrisVault.Core;

public class Dex3XDService(SAV3XD save) : DexGenService(save)
{
    protected override DexItemForm GetDexItemForm(ushort species, bool isOwned, bool isOwnedShiny, byte form, Gender gender)
    {
        var pi = save.Personal.GetFormEntry(species, form);

        // TODO all memo part dont work (wrong values)

        // Span<ushort> subLength = stackalloc ushort[16];
        // int[] subOffsets = new int[16];
        // for (int i = 0; i < 16; i++)
        // {
        //     subLength[i] = BinaryPrimitives.ReadUInt16BigEndian(save.Data.AsSpan(0x20 + (2 * i)));
        //     subOffsets[i] = BinaryPrimitives.ReadUInt16BigEndian(save.Data.AsSpan(0x40 + (4 * i))) | (BinaryPrimitives.ReadUInt16BigEndian(save.Data.AsSpan(0x40 + (4 * i) + 2)) << 16);
        // }

        // var Memo = subOffsets[5] + 0xA8;

        // var memo = new StrategyMemo(save.Data.AsSpan(Memo, subLength[5]), xd: true);

        // var entry = memo.GetEntry(species);

        var isCaught = isOwned || save.GetCaught(species);
        var isSeen = isCaught || save.GetSeen(species);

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
        return [];
    }

    public override async Task EnableSpeciesForm(EnableSpeciesFormPayload payload)
    {
        if (!save.Personal.IsPresentInGame(payload.Species, payload.Form))
            return;

        if (payload.IsSeen)
            save.SetSeen(payload.Species, true);

        if (payload.IsCaught)
            save.SetCaught(payload.Species, true);
    }
}
