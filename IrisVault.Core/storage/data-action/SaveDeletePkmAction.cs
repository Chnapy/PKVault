
namespace IrisVault.Core;

public record SaveDeletePkmActionInput(uint saveId, string[] pkmIds);

public class SaveDeletePkmAction(
    ISavesLoadersService savesLoadersService, IPkmVariantLoader pkmVariantLoader
) : DataAction<SaveDeletePkmActionInput>
{
    protected override async Task<DataActionPayload> Execute(SaveDeletePkmActionInput input, DataUpdateFlags flags)
    {
        if (input.pkmIds.Length == 0)
        {
            throw new ArgumentException($"Pkm version ids cannot be empty");
        }

        async Task<DataActionPayload> act(string pkmId)
        {
            var saveLoaders = savesLoadersService.GetLoadersRequired(input.saveId);

            var dto = saveLoaders.Pkms.GetDto(pkmId);
            if (dto == default)
            {
                throw new KeyNotFoundException("Save Pkm not found");
            }

            var attachedVariant = await pkmVariantLoader.GetEntityBySave(dto.SaveId, dto.IdBase);
            var attachedSavePkms = saveLoaders.Pkms.GetDtosByIdBase(dto.IdBase);

            if (attachedVariant != null)
            {
                if (attachedSavePkms.Count < 2)
                {
                    attachedVariant.AttachedSaveId = null;
                    attachedVariant.AttachedSavePkmIdBase = null;
                    await pkmVariantLoader.UpdateEntity(attachedVariant);
                }
            }

            saveLoaders.Pkms.DeleteDto(pkmId);
            saveLoaders.Pkms.FlushParty();

            foreach (var pkm in attachedSavePkms.Values)
                flags.Saves.UseSave(input.saveId).SavePkms.Ids.Add(pkm.Id);

            return new(
                type: DataActionType.SAVE_DELETE_PKM,
                parameters: [saveLoaders.Save.Version, dto.Nickname, dto.Species]
            );
        }

        List<DataActionPayload> payloads = [];
        foreach (var pkmId in input.pkmIds)
        {
            payloads.Add(await act(pkmId));
        }

        return payloads[0];
    }
}
