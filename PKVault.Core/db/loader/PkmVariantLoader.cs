using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using PKHeX.Core;

namespace PKVault.Core;

public record PkmVariantLoaderAddPayload(
    BoxDTO Box,
    int BoxSlot,
    bool IsMain,
    bool IsExternal,
    uint? AttachedSaveId,
    string? AttachedSavePkmIdBase,
    EntityContext Context,
    byte Generation,
    ImmutablePKM Pkm,

    string? Id = null,    // override Pkm ID
    string? Hash = null,    // override Pkm hash, useful with disabled Pkm
    string? Filepath = null,    // override Pkm filepath, useful with disabled Pkm
    bool Updated = true,
    bool CheckPkm = true    // check if Pkm is disabled
);

public interface IPkmVariantLoader : IEntityLoader<PkmVariantDTO, PkmVariantEntity>
{
    public Task<PkmVariantDTO> CreateDTO(PkmVariantEntity entity);
    public Task<PkmVariantEntity> AddEntity(PkmVariantLoaderAddPayload payload);
    public Task<IEnumerable<PkmVariantEntity>> AddEntities(IEnumerable<PkmVariantLoaderAddPayload> payloads);
    public Task UpdateEntity(PkmVariantEntity entity, BoxDTO? box = null);
    public Task UpdateEntity(PkmVariantEntity entity, ImmutablePKM pkm, BoxDTO? box = null);
    public Task DeleteEntityDBOnly(PkmVariantEntity entity);
    public Task DeleteEntityDBOnlyAndUntrackFile(PkmVariantEntity entity);

    public Task<Dictionary<int, Dictionary<string, PkmVariantEntity>>> GetEntitiesByBox(int boxId);
    public Task<Dictionary<int, Dictionary<string, PkmVariantEntity>>> GetEntitiesByBox(string boxId);
    public Task<Dictionary<string, PkmVariantEntity>> GetEntitiesByBox(int boxId, int boxSlot);
    public Task<Dictionary<string, PkmVariantEntity>> GetEntitiesByBox(string boxId, int boxSlot);
    public Task<Dictionary<string, PkmVariantEntity>> GetEntitiesBySave(uint saveId);
    public Task<Dictionary<uint, List<PkmVariantEntity>>> GetEntitiesAttachedGroupedBySave();
    public Task<Dictionary<string, PkmVariantEntity>> GetEntitiesAttached();

    public Task<Dictionary<string, PkmVariantEntity>> GetExternalEntitiesDisabledOrNotInPaths(IEnumerable<string> paths);
    public Task<(HashSet<string> Ids, HashSet<string> Filepaths)> GetIdsAndFilepathsWithoutExternalDisabled();

    public Task<PkmVariantEntity?> GetEntityBySave(uint saveId, string savePkmIdBase);
    public Task<bool> HasEntityByForm(ushort species, byte form, Gender gender);
    public Task<bool> HasEntityByFormShiny(ushort species, byte form, Gender gender);
    public Task<bool> HasEntityByFormAlpha(ushort species, byte form, Gender gender);
    public Task<ImmutablePKM> GetPKM(PkmVariantEntity entity);
}

public class PkmVariantLoader : EntityLoader<PkmVariantDTO, PkmVariantEntity>, IPkmVariantLoader
{
    private IFileIOService fileIOService;
    private StaticDataService staticDataService;
    private IPkmFileLoader pkmFileLoader;
    private readonly string appPath;
    private readonly string language;

    private readonly GameVersionUtil.VersionChecker versionChecker = new();

    public PkmVariantLoader(
        IFileIOService _fileIOService,
        ISessionServiceMinimal sessionService,
        ISettingsService settingsService,
        IPkmFileLoader _pkmFileLoader,
        SessionDbContext db,
        StaticDataService _staticDataService
    ) : base(
        sessionService, db
    )
    {
        fileIOService = _fileIOService;
        staticDataService = _staticDataService;
        pkmFileLoader = _pkmFileLoader;

        var settings = settingsService.GetSettings();

        appPath = settings.AppDirectory;
        language = settings.GetLanguageForPKHeX();
    }

    public async Task<PkmVariantDTO> CreateDTO(PkmVariantEntity entity)
    {
        var pkm = await GetPKM(entity);

        var evolves = await staticDataService.GetStaticEvolves();

        var filepathAbsolute = MatcherUtil.NormalizePath(Path.Combine(appPath, entity.Filepath));
        var isFilePresent = fileIOService.Exists(filepathAbsolute);

        var dto = new PkmVariantDTO(
            Id: entity.Id,
            Generation: entity.Generation,

            BoxId: int.Parse(entity.BoxId),
            BoxSlot: entity.BoxSlot,
            IsMain: entity.IsMain,
            IsExternal: entity.IsExternal,
            AttachedSaveId: entity.AttachedSaveId,
            AttachedSavePkmIdBase: entity.AttachedSavePkmIdBase,

            IsFilePresent: isFilePresent,
            Filepath: entity.Filepath,
            FilepathAbsolute: filepathAbsolute,
            Notes: entity.Notes,
            Tags: entity.Tags
        )
        {
            SettingsLanguage = language,
            Evolves = evolves,
            Pkm = pkm,
            VersionChecker = versionChecker,
        };

        return dto;
    }

    public override async Task<PkmVariantEntity?> GetEntity(string id)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntity");

        return await dbSet
            .Include(p => p.PkmFile)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public override async Task<Dictionary<string, PkmVariantEntity>> GetAllEntities()
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetAllEntities");

        return await dbSet
            .Include(p => p.PkmFile)
            .ToDictionaryAsync(p => p.Id);
    }

    public override async Task<Dictionary<string, PkmVariantEntity?>> GetEntitiesByIds(string[] ids)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntitiesByIds");

        var found = await dbSet
            .Where(p => ids.Contains(p.Id))
            .Include(p => p.PkmFile)
            .ToDictionaryAsync(p => p.Id);

        var result = new Dictionary<string, PkmVariantEntity?>(ids.Length);
        foreach (var id in ids)
        {
            found.TryGetValue(id, out var entity);
            result[id] = entity;
        }

        return result;
    }

    public async Task<Dictionary<int, Dictionary<string, PkmVariantEntity>>> GetEntitiesByBox(int boxId)
    {
        return await GetEntitiesByBox(boxId.ToString());
    }

    public async Task<Dictionary<int, Dictionary<string, PkmVariantEntity>>> GetEntitiesByBox(string boxId)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntitiesByBox");

        return await dbSet.Where(p => p.BoxId == boxId)
            .Include(p => p.PkmFile)
            .GroupBy(p => p.BoxSlot)
            .ToDictionaryAsync(
                p => p.First().BoxSlot,
                p => p.ToDictionary(p => p.Id)
            );
    }

    public async Task<Dictionary<string, PkmVariantEntity>> GetEntitiesByBox(int boxId, int boxSlot)
    {
        return await GetEntitiesByBox(boxId.ToString(), boxSlot);
    }

    public async Task<Dictionary<string, PkmVariantEntity>> GetEntitiesByBox(string boxId, int boxSlot)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntitiesByBox + Slot");

        return await dbSet.Where(p => p.BoxId == boxId && p.BoxSlot == boxSlot)
            .Include(p => p.PkmFile)
            .ToDictionaryAsync(p => p.Id);
    }

    public async Task<Dictionary<string, PkmVariantEntity>> GetEntitiesBySave(uint saveId)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntitiesBySave");

        return await dbSet.Where(p => p.AttachedSaveId == saveId)
            .Include(p => p.PkmFile)
            .ToDictionaryAsync(p => p.AttachedSavePkmIdBase!);
    }

    public async Task<PkmVariantEntity?> GetEntityBySave(uint saveId, string savePkmIdBase)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntityBySave");

        return await dbSet.Where(p => p.AttachedSaveId == saveId && p.AttachedSavePkmIdBase == savePkmIdBase)
            .Include(p => p.PkmFile)
            .FirstOrDefaultAsync();
    }

    public async Task<Dictionary<uint, List<PkmVariantEntity>>> GetEntitiesAttachedGroupedBySave()
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntitiesAttachedGroupedBySave");

        return await dbSet.Where(p => p.AttachedSaveId != null)
            .Include(p => p.PkmFile)
            .GroupBy(p => (uint)p.AttachedSaveId!)
            .ToDictionaryAsync(g => g.Key, g => g.ToList());
    }

    public async Task<Dictionary<string, PkmVariantEntity>> GetEntitiesAttached()
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - GetEntitiesAttached");

        return await dbSet.Where(p => p.AttachedSaveId != null)
            .Include(p => p.PkmFile)
            .ToDictionaryAsync(p => p.Id);
    }

    public async Task<Dictionary<string, PkmVariantEntity>> GetExternalEntitiesDisabledOrNotInPaths(IEnumerable<string> paths)
    {
        var dbSet = await GetDbSet();

        return await dbSet
            .AsNoTracking()
            .Where(p => p.IsExternal)
            .Include(p => p.PkmFile)
            .Where(p => p.PkmFile!.Error != null || !paths.Contains(p.PkmFile!.Filepath))
            .ToDictionaryAsync(p => p.Id);
    }

    public async Task<(HashSet<string> Ids, HashSet<string> Filepaths)> GetIdsAndFilepathsWithoutExternalDisabled()
    {
        var dbSet = await GetDbSet();

        var data = await dbSet
            .AsNoTracking()
            .Include(p => p.PkmFile)
            .Where(p => !p.IsExternal || p.PkmFile!.Error == null)
            .Select(p => new { p.Id, p.Filepath })
            .ToListAsync();

        var ids = data.Select(x => x.Id).ToHashSet();
        var filepaths = data.Select(x => x.Filepath).ToHashSet();

        return (ids, filepaths);
    }

    public async Task<bool> HasEntityByForm(ushort species, byte form, Gender gender)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - HasEntityByForm");

        return await dbSet
            .AnyAsync(p => p.Species == species && p.Form == form && p.Gender == gender);
    }

    public async Task<bool> HasEntityByFormShiny(ushort species, byte form, Gender gender)
    {
        var dbSet = await GetDbSet();

        // using var _ = log.Time($"{typeof(PkmVariantEntity)} - HasEntityByFormShiny");

        return await dbSet
            .AnyAsync(p => p.Species == species && p.Form == form && p.Gender == gender && p.IsShiny);
    }

    public async Task<bool> HasEntityByFormAlpha(ushort species, byte form, Gender gender)
    {
        var dbSet = await GetDbSet();

        return await dbSet
            .AnyAsync(p => p.Species == species && p.Form == form && p.Gender == gender && p.IsAlpha);
    }

    public async Task<PkmVariantEntity> AddEntity(PkmVariantLoaderAddPayload payload)
    {
        var entity = await GetEntityFromAddPayload(payload);

        try
        {
            return await AddEntity(entity);
        }
        catch (DbUpdateException ex)
        {
            if (ex.InnerException is SqliteException sqliteEx)
            {
                // unique constraint error
                if (sqliteEx.SqliteExtendedErrorCode == 2067)
                {
                    throw new InvalidOperationException(
                        $"Duplicate variant already exists with given data:"
                        + $"\nID = {entity.Id}"
                        + $"\nFilepath = {entity.Filepath}",
                        sqliteEx
                    );
                }
            }

            throw;
        }
    }

    public async Task<IEnumerable<PkmVariantEntity>> AddEntities(IEnumerable<PkmVariantLoaderAddPayload> payloads)
    {
        var entities = await Task.WhenAll(payloads.Select(GetEntityFromAddPayload));

        return await base.AddEntities(entities);
    }

    private async Task<PkmVariantEntity> GetEntityFromAddPayload(PkmVariantLoaderAddPayload payload)
    {
        if (payload.CheckPkm && !payload.Pkm.IsEnabled)
        {
            throw new InvalidOperationException($"Cannot add disabled PkmVariant");
        }

        var box = payload.Box;

        if (box.Type == BoxType.Inventory)
            throw new ArgumentException($"Cannot add PkmVariant in box Inventory");

        if (payload.BoxSlot >= box.SlotCount)
        {
            throw new ArgumentException($"Wrong PkmVariant BoxSlot={payload.BoxSlot}, should be less than box.SlotCount={box.SlotCount}");
        }

        var evolves = await staticDataService.GetStaticEvolves();

        var id = payload.Id
            ?? Guid.NewGuid().ToString();
        var hash = payload.Hash
            ?? payload.Pkm.GetPKMIdBase(evolves);
        var filepath = payload.Filepath
            ?? pkmFileLoader.GetPKMFilepath(payload.Pkm, id);

        return new PkmVariantEntity()
        {
            Id = id,
            Hash = hash,
            BoxId = box.Id,
            BoxSlot = payload.BoxSlot,
            IsMain = payload.IsMain,
            IsExternal = payload.IsExternal,
            AttachedSaveId = payload.AttachedSaveId,
            AttachedSavePkmIdBase = payload.AttachedSavePkmIdBase,
            Context = payload.Context,
            Generation = payload.Generation,

            Species = payload.Pkm.Species,
            Form = payload.Pkm.Form,
            Gender = payload.Pkm.Gender,
            IsShiny = payload.Pkm.IsShiny,
            IsAlpha = payload.Pkm.IsAlpha,

            Filepath = filepath,
            PkmFile = await pkmFileLoader.PrepareEntity(payload.Pkm, filepath, updated: payload.Updated, checkPkm: payload.CheckPkm),
        };
    }

    public async Task UpdateEntity(PkmVariantEntity entity, BoxDTO? box = null)
    {
        if (box != null)
        {
            if (entity.BoxSlot >= box.SlotCount)
            {
                throw new ArgumentException($"Wrong PkmVariant {entity.Id} BoxSlot={entity.BoxSlot}, should be less than box.SlotCount={box.SlotCount}");
            }
        }

        await base.UpdateEntity(entity);
    }

    public async Task UpdateEntity(PkmVariantEntity entity, ImmutablePKM pkm, BoxDTO? box = null)
    {
        if (pkm.IsEnabled)
        {
            var filepath = pkmFileLoader.GetPKMFilepath(pkm, entity.Id);
            var oldFormatFilepath = pkmFileLoader.GetPKMFilepath(pkm, entity.Hash);

            if ((filepath != entity.Filepath && oldFormatFilepath != entity.Filepath) || entity.PkmFile == null)
            {
                entity.Filepath = filepath;
                entity.PkmFile = await pkmFileLoader.PrepareEntity(pkm, entity.Filepath);
            }
            else
            {
                entity.PkmFile.Data = pkmFileLoader.GetPKMBytes(pkm);
                entity.PkmFile.Updated = true;
            }

            entity.Species = pkm.Species;
            entity.Form = pkm.Form;
            entity.Gender = pkm.Gender;
            entity.IsShiny = pkm.IsShiny;
            entity.IsAlpha = pkm.IsAlpha;
        }

        await UpdateEntity(entity, box);
    }

    public override async Task DeleteEntity(PkmVariantEntity entity)
    {
        entity.PkmFile?.Deleted = true;

        await UpdateEntity(entity);

        await base.DeleteEntity(entity);
    }

    public async Task DeleteEntityDBOnly(PkmVariantEntity entity)
    {
        await base.DeleteEntity(entity);
    }

    /**
     * Like DeleteEntityDBOnly, but also drops the now-unreferenced PkmFile row.
     */
    public async Task DeleteEntityDBOnlyAndUntrackFile(PkmVariantEntity entity)
    {
        if (entity.PkmFile != null)
        {
            db.PkmFiles.Remove(entity.PkmFile);
        }

        await base.DeleteEntity(entity);
    }

    protected override async Task<PkmVariantDTO> GetDTOFromEntity(PkmVariantEntity entity)
    {
        return await CreateDTO(entity);
    }

    protected override DbSet<PkmVariantEntity> GetDbSetRaw() => db.PkmVersions;

    public async Task<ImmutablePKM> GetPKM(PkmVariantEntity entity)
    {
        ArgumentNullException.ThrowIfNull(entity.PkmFile);
        return pkmFileLoader.CreatePKM(entity.PkmFile, entity.Context);
    }
}
