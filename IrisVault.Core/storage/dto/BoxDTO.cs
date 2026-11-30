using PKHeX.Core;

namespace IrisVault.Core;

public record BoxDTO(
    string Id,
    BoxType Type,
    string Name,
    int SlotCount,
    int Order,
    string? BankId,
    InventoryType? InventoryType = null,
    string? WallpaperName = null,
    GameVersion? version = null
) : IWithId
{
    public int IdInt => int.Parse(Id);

    public bool CanSaveWrite => Type == BoxType.Box || Type == BoxType.Inventory;

    public bool CanSaveReceivePkm => BoxLoader.CanIdReceivePkm((int)Type, version ?? GameVersion.Any);
}

public enum BoxType : int
{
    /// <summary> Items only, should not conflict with save box IDs </summary>
    Inventory = -1000,

    Box = 0,
    Party = -1,

    /// <summary> Battle Box </summary>
    BattleBox = -2,

    /// <summary> Daycare </summary>
    Daycare = -3,

    /// <summary> Miscellaneous Origin (usually in-game scripted event recollection) </summary>
    Scripted = -31,

    /// <summary> Global Trade Station (GTS) </summary>
    GTS = -4,

    /// <summary> Pokémon Global Link (PGL) </summary>
    PGL = -41,

    /// <summary> Surprise Trade Upload/Download </summary>
    SurpriseTrade = -42,

    /// <summary> Fused Legendary Storage </summary>
    Fused = -5,

    /// <summary> Underground area wild Pokémon cache </summary>
    /// <remarks>
    /// <see cref="GameVersion.BD"/>
    /// <see cref="GameVersion.SP"/>
    /// </remarks>
    Underground = -6,

    /// <summary> Poké Pelago (Gen7) </summary>
    Resort = -7,

    /// <summary> Ride Legendary Slot (S/V) </summary>
    Ride = -8,

    /// <summary> Shiny Overworld Cache </summary>
    Shiny = -9,

    /// <summary> Battle Agency (Gen7) </summary>
    BattleAgency = -10,

    /// <summary> Gen4 HeartGold/SoulSilver pedometer accessory upload </summary>
    Pokéwalker = -11,
}
