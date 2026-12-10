using PKHeX.Core;
using Serilog;

namespace PKVault.Core;

public record SynchronizePkmActionInputItem(string PkmVariantId, string SavePkmIdBase, string? SavePkmId);

public record SynchronizePkmActionInput(
    SynchronizePkmActionInputItem[] pkmVariantAndPkmSaveIds
);

public class SynchronizePkmAction(
    IServiceProvider sp,
    StaticDataService staticDataService,
    IPkmSharePropertiesService pkmSharePropertiesService,
    IPkmVariantLoader pkmVariantLoader, ISavesLoadersService savesLoadersService
) : DataAction<SynchronizePkmActionInput>
{
    public async Task<SynchronizePkmActionInput[]> GetSavesPkmsToSynchronize()
    {
        var saveLoaders = savesLoadersService.GetAllLoaders();

        if (saveLoaders.Length == 0)
        {
            return [];
        }

        using var _ = Log.Logger.Time($"Check saves to synchronize ({saveLoaders.Length} saves)");

        var pkmVariantsBySaveId = await pkmVariantLoader.GetEntitiesAttachedGroupedBySave();

        List<SynchronizePkmActionInput> synchronizationData = [];

        foreach (var saveLoader in saveLoaders)
        {
            pkmVariantsBySaveId.TryGetValue(saveLoader.Save.Id, out var pkmVariantsBySave);

            var result = new List<SynchronizePkmActionInputItem>();

            foreach (var pkmVariant in pkmVariantsBySave ?? [])
            {
                if (pkmVariant.AttachedSavePkmIdBase != null)
                {
                    var savePkms = saveLoader.Pkms.GetDtosByIdBase(pkmVariant.AttachedSavePkmIdBase);
                    if (savePkms.Count != 1)
                        continue;

                    var savePkm = savePkms.Values.First();
                    var variantPkm = await pkmVariantLoader.GetPKM(pkmVariant);

                    if (variantPkm.IsEnabled && variantPkm.DynamicChecksum != savePkm.DynamicChecksum)
                    {
                        result.Add(new(pkmVariant.Id, pkmVariant.AttachedSavePkmIdBase, savePkm.Id));
                    }
                }
            }

            if (result.Count > 0)
            {
                synchronizationData.Add(new SynchronizePkmActionInput([.. result]));
            }
        }

        return [.. synchronizationData];
    }

    protected override async Task<DataActionPayload> Execute(SynchronizePkmActionInput input, DataUpdateFlags flags)
    {
        await SynchronizeSaveToPkmVariant(input);

        var pkmVariant = await pkmVariantLoader.GetEntityRequired(input.pkmVariantAndPkmSaveIds[0].PkmVariantId);

        return new(
            type: DataActionType.PKM_SYNCHRONIZE,
            parameters: [pkmVariant.AttachedSaveId, input.pkmVariantAndPkmSaveIds.Length]
        );
    }

    public async Task SynchronizeSaveToPkmVariant(SynchronizePkmActionInput input)
    {
        if (input.pkmVariantAndPkmSaveIds.Length == 0)
        {
            throw new ArgumentException($"Pkm main & pkm save ids cannot be empty");
        }

        var evolves = await staticDataService.GetStaticEvolves();

        var dexService = new DexMainService(sp);

        async Task act(string pkmVariantId, string savePkmIdBase, string? savePkmId)
        {
            Log.Information($"Synchronize save->variant {savePkmId ?? savePkmIdBase} -> {pkmVariantId}");

            var pkmVariantEntity = await pkmVariantLoader.GetEntityRequired(pkmVariantId);
            var pkmVariantEntities = (await pkmVariantLoader.GetEntitiesByBox(pkmVariantEntity.BoxId, pkmVariantEntity.BoxSlot)).Values.ToList();

            if (pkmVariantEntity.AttachedSaveId == null)
            {
                throw new ArgumentException($"Cannot synchronize pkm detached from save, pkmVariant.id={pkmVariantId}");
            }

            var saveLoaders = savesLoadersService.GetLoadersRequired((uint)pkmVariantEntity.AttachedSaveId!);

            PkmSaveDTO? GetSavePkm()
            {
                if (savePkmId != null)
                    return saveLoaders.Pkms.GetDto(savePkmId);

                var savePkms = saveLoaders.Pkms.GetDtosByIdBase(savePkmIdBase);
                if (savePkms.Count != 1)
                {
                    throw new InvalidOperationException($"Multiple savePkms found ({savePkms.Count}) for pkmVariant.id={pkmVariantId} savePkmIdBase={savePkmIdBase}");
                }

                return savePkms.First().Value;
            }

            var savePkm = GetSavePkm();
            ArgumentNullException.ThrowIfNull(savePkm);

            foreach (var variant in pkmVariantEntities)
            {
                Log.Debug($"Synchronize save->variant loop - {savePkm.IdBase} -> {variant.Id}");

                var variantPkm = await pkmVariantLoader.GetPKM(variant);
                if (!variantPkm.IsEnabled)
                {
                    Log.Debug($"!variantPkm.IsEnabled => {variant.Id}");
                    continue;
                }

                var versions = Enum.GetValues<GameVersion>().Where(version =>
                    version.IsValidSavedVersion()
                    && version.SaveFileType > 0
                    && version.Context == variantPkm.Context
                );

                var correctSpeciesForm = EvolveUtil.IsSameOrDescendantOf(evolves, variantPkm.Species, savePkm.Pkm.Species)
                    && GameVersionUtil.IsPresentInGame(variantPkm.Context.GetSingleGameVersion(), savePkm.Pkm.Species, savePkm.Pkm.GetRawForm())
                    && versions.Any(version => GameVersionUtil.IsPresentInGame(version, savePkm.Pkm.Species, savePkm.Pkm.GetRawForm()));
                if (!correctSpeciesForm)
                {
                    Log.Debug($"!correctSpeciesForm => {variant.Id} / save.Species={savePkm.Pkm.Species} save.Form={savePkm.Pkm.Form} / variant.Species={variantPkm.Species}");
                    continue;
                }

                var oldDexId = DexLoader.GetId(variantPkm.Species, variantPkm.Form, variantPkm.Gender);

                variantPkm = variantPkm.Update(pkm =>
                {
                    pkmSharePropertiesService.SharePropertiesTo(savePkm.Pkm, pkm, null);
                });

                var nextDexId = DexLoader.GetId(variantPkm.Species, variantPkm.Form, variantPkm.Gender);

                var variantEntity = await pkmVariantLoader.GetEntityRequired(variant.Id);
                await pkmVariantLoader.UpdateEntity(variantEntity, variantPkm);

                if (nextDexId != oldDexId)
                    await dexService.EnablePKM(variantPkm);
            }
        }

        foreach (var (pkmVariantId, savePkmIdBase, savePkmId) in input.pkmVariantAndPkmSaveIds)
        {
            await act(pkmVariantId, savePkmIdBase, savePkmId);
        }
    }

    public async Task SynchronizePkmVariantToSave(SynchronizePkmActionInput input, DataUpdateFlags flags)
    {
        if (input.pkmVariantAndPkmSaveIds.Length == 0)
        {
            throw new ArgumentException($"Pkm main & pkm save ids cannot be empty");
        }

        async Task act(string pkmVariantId, string savePkmIdBase)
        {
            Log.Information($"Synchronize variant->save {pkmVariantId} -> {savePkmIdBase}");

            var pkmVariantEntity = await pkmVariantLoader.GetEntityRequired(pkmVariantId);
            var pkmVariantEntities = (await pkmVariantLoader.GetEntitiesByBox(pkmVariantEntity.BoxId, pkmVariantEntity.BoxSlot)).Values.ToList();

            if (pkmVariantEntity.AttachedSaveId == null)
            {
                throw new ArgumentException($"Cannot synchronize pkm detached from save, pkmVariant.id={pkmVariantId}");
            }

            var saveLoaders = savesLoadersService.GetLoadersRequired((uint)pkmVariantEntity.AttachedSaveId!);
            var savePkms = saveLoaders.Pkms.GetDtosByIdBase(savePkmIdBase);
            if (savePkms.Count != 1)
            {
                throw new InvalidOperationException($"Multiple savePkms found ({savePkms.Count}) for pkmVariant.id={pkmVariantId} savePkmIdBase={savePkmIdBase}");
            }

            var savePkm = savePkms.First().Value;
            if (savePkm == null)
            {
                Log.Debug($"Attached save pkm not found for pkmVariant.Id={pkmVariantId}");
                return;
            }

            var variantPkm = await pkmVariantLoader.GetPKM(pkmVariantEntity);

            var correctSpeciesForm = saveLoaders.Save.Personal.IsPresentInGame(variantPkm.Species, variantPkm.GetRawForm())
                && GameVersionUtil.IsPresentInGame(variantPkm.Context.GetSingleGameVersion(), savePkm.Pkm.Species, savePkm.Pkm.GetRawForm());
            if (!correctSpeciesForm)
            {
                return;
            }

            if (saveLoaders.Save.Language != 0 && saveLoaders.Save.Language != variantPkm.Language)
            {
                variantPkm = variantPkm.Update(pkm =>
                {
                    pkm.Language = saveLoaders.Save.Language;
                });
                var variantEntity = await pkmVariantLoader.GetEntityRequired(pkmVariantEntity.Id);
                await pkmVariantLoader.UpdateEntity(variantEntity, variantPkm);
            }

            var attachedVariantEntity = await pkmVariantLoader.GetEntityBySave(savePkm.SaveId, savePkm.IdBase);

            savePkm = savePkm with
            {
                Pkm = savePkm.Pkm.Update(pkm =>
                {
                    pkmSharePropertiesService.SharePropertiesTo(variantPkm, pkm, savePkm.Save.GetSave());
                })
            };

            saveLoaders.Pkms.WriteDto(savePkm);
            flags.Saves.UseSave(saveLoaders.Save.Id).SavePkms.Ids.Add(savePkm.Id);
        }

        foreach (var (pkmVariantId, savePkmIdBase, _) in input.pkmVariantAndPkmSaveIds)
        {
            await act(pkmVariantId, savePkmIdBase);
        }
    }
}
