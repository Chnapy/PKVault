using Microsoft.Extensions.DependencyInjection;
using PKHeX.Core;
using Serilog;

namespace PKVault.Core;

/**
 * Gives Pokedex data for PKVault and saves.
 */
public class DexService(
    IServiceProvider sp,
    StaticDataService staticDataService, ISavesLoadersService savesLoadersService
)
{
    public async Task<Dictionary<ushort, Dictionary<uint, DexItemDTO>>> GetDex(HashSet<ushort>? speciesSet)
    {
        var saveLoaders = savesLoadersService.GetAllLoaders();

        return await GetDex([FakeSaveFile.Default.ID32, .. saveLoaders.Select(sl => sl.Save.Id)], speciesSet);
    }

    public async Task<Dictionary<ushort, Dictionary<uint, DexItemDTO>>> GetDex(uint[] saveIds, HashSet<ushort>? speciesSet)
    {
        if (saveIds.Length == 0)
        {
            return [];
        }

        List<SaveWrapper> saves = [.. saveIds
            .Select(id => id == FakeSaveFile.Default.ID32
                ? new(FakeSaveFile.Default)
                : savesLoadersService.GetLoaders(id)?.Save
            )
            .OfType<SaveWrapper>()
        ];

        var staticSpecies = await staticDataService.GetStaticSpecies();

        var maxSpecies = saves.Max(save => save.MaxSpeciesID);

        using var _ = Log.Logger.Time($"Update Dex with {saves.Count} saves (max-species={maxSpecies})");

        Dictionary<ushort, Dictionary<uint, DexItemDTO>> dex = [];

        using var scope = sp.CreateScope();

        foreach (var save in saves)
        {
            var service = GetDexService(save, scope.ServiceProvider);

            // var time = log.Time($"Update Dex with save {save.ID32} {save.Version}");
            var success = service != null && (await service.UpdateDexWithSave(dex, staticSpecies, speciesSet));
            // time();
        }

        return dex;
    }

    public DexGenService? GetDexService(SaveWrapper save, IServiceProvider scopedSp)
    {
        DexGenService? notHandled(SaveWrapper save)
        {
            Log.Warning("Save version/gen not handled: " + save.Version + "/" + save.Generation);
            return null;
        }

        return save.GetSave() switch
        {
            FakeSaveFile => new DexMainService(scopedSp),
            SAV1 sav1 => new Dex123Service(sav1),
            SAV2 sav2 => new Dex123Service(sav2),
            SAV3 sav3 => new Dex123Service(sav3),
            SAV3XD sav3XD => new Dex3XDService(sav3XD),
            SAV3Colosseum sav3Colo => new Dex3ColoService(sav3Colo),
            SAV4 sav4 => new Dex4Service(sav4),
            SAV5 sav5 => new Dex5Service(sav5),
            SAV6XY xy => new Dex6XYService(xy),
            SAV6AO ao => new Dex6AOService(ao),
            SAV7b lgpe => new Dex7bService(lgpe),
            SAV7 sav7 => new Dex7Service(sav7),
            SAV8SWSH ss => new Dex8SWSHService(ss),
            SAV8BS bs => new Dex8BSService(bs),
            SAV8LA la => new Dex8LAService(la),
            SAV9SV sv => new Dex9SVService(sv),
            SAV9ZA za => new Dex9ZAService(za),
            _ => notHandled(save),
        };
    }
}
