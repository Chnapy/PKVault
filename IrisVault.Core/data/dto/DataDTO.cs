
namespace IrisVault.Core;

public record DataDTO(
    StaticDataDTO? StaticData,
    DataDTOState<Dictionary<string, BankDTO?>>? MainBanks,
    DataDTOState<Dictionary<string, BoxDTO?>>? MainBoxes,
    DataDTOState<Dictionary<string, PkmVariantDTO?>>? MainPkmVariants,
    DataDTOState<Dictionary<string, PkmLegalityDTO?>>? MainPkmLegalities,
    Dictionary<string, InventoryItemDTO>? MainInventoryItems,
    DataDTOState<Dictionary<ushort, Dictionary<uint, DexItemDTO>>>? Dex,
    List<DataSaveDTO>? Saves,
    bool InvalidateAllSaves,
    List<DataActionPayload>? Actions,
    WarningsDTO? Warnings,
    IDictionary<uint, SaveInfosDTO>? SaveInfos,
    List<BackupDTO>? Backups,
    SettingsDTO? Settings
)
{
    public DataDTOType Type => DataDTOType.DATA_DTO;
};

public record DataSaveDTO(
    uint SaveId,
    List<BoxDTO>? SaveBoxes,
    DataDTOState<Dictionary<string, PkmSaveDTO?>>? SavePkms,
    DataDTOState<Dictionary<string, PkmLegalityDTO?>>? SavePkmLegality,
    Dictionary<string, InventoryItemDTO>? SaveInventoryItems
);

public enum DataDTOType : uint
{
    DATA_DTO = 1
}

public record DataDTOState<T>(bool All, T Data);
