using PKHeX.Core;

namespace IrisVault.Core;

public class DexFormEntity : IEntity
{
    public override required string Id { get; init; }
    public required ushort Species { get; init; }
    public required byte Form { get; init; }
    public required Gender Gender { get; init; }
    public required EntityContext Context { get; set; }
    public required GameVersion Version { get; set; }
    public required bool IsCaught { get; set; }
    public required bool IsCaughtShiny { get; set; }
    public required bool IsCaughtAlpha { get; set; }
    public required bool IsOwnedGigantamax { get; set; }
    public required List<LanguageID> Languages { get; set; }
}
