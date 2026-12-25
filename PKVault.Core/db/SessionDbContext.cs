using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Serilog;

namespace PKVault.Core;

public class SessionDbContext(
    ISessionServiceMinimal sessionService, IDbSeedingService dbSeedingService
) : DbContext
{
    // static ConcurrentDictionary<Guid, DbContextId> contexts = [];

    public DbSet<BankEntity> Banks { get; set; }
    public DbSet<BoxEntity> Boxes { get; set; }
    public DbSet<PkmVariantEntity> PkmVersions { get; set; }
    public DbSet<InventoryItemEntity> InventoryItems { get; set; }
    public DbSet<DexFormEntity> Pokedex { get; set; }
    public DbSet<PkmFileEntity> PkmFiles { get; set; }
    public DbSet<MetaEntity> Metas { get; set; }

    public DataUpdateFlagsState BanksFlags = new();
    public DataUpdateFlagsState BoxesFlags = new();
    public DataUpdateFlagsState PkmVariantsFlags = new();
    public DataUpdateFlagsState InventoryItemsFlags = new();
    public DataUpdateFlagsState DexFlags = new();

    // The following configures EF to create a Sqlite database file in the
    // special "local" folder for your platform.
    protected override void OnConfiguring(DbContextOptionsBuilder options)
    {
        Log.Information($"DB Configure Data Source={sessionService.SessionDbPath}");
        options
            .UseSqlite($"Data Source={sessionService.SessionDbPath}")
            .LogTo(str => Log.Debug(str), LogUtil.DBLogLevel)
            // ignore not relevant warning "PRAGMA foreign_keys = 0" in migrations
            .ConfigureWarnings(w => w.Ignore(RelationalEventId.NonTransactionalMigrationOperationWarning))
            .EnableDetailedErrors()
            // PKVault does not contain any sensitive data
            .EnableSensitiveDataLogging()
            .UseAsyncSeeding(dbSeedingService.Seed);

        // contexts.TryAdd(ContextId.InstanceId, ContextId);

        // log.LogInformation($"ADD DB CONTEXT = {ContextId}");
        // log.LogInformation($"REMAINS = {string.Join('\n', contexts)}");
    }

    // public override void Dispose()
    // {
    //     contexts.Remove(ContextId.InstanceId, out _);

    //     log.LogInformation($"REMOVE DB CONTEXT = {ContextId}");
    //     log.LogInformation($"REMAINS = {string.Join('\n', contexts)}");

    //     base.Dispose();
    // }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<BankEntity>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.View)
              .HasConversion(
                  v => JsonSerializer.Serialize(v, EntityJsonContext.Default.BankView),
                  v => JsonSerializer.Deserialize(v, EntityJsonContext.Default.BankView)!
              )
              .HasColumnType("TEXT");

            entity
                .HasMany<BoxEntity>()
                .WithOne()
                .HasForeignKey(p => p.BankId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<BoxEntity>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity
                .HasMany<PkmVariantEntity>()
                .WithOne()
                .HasForeignKey(e => e.BoxId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<PkmVariantEntity>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.HasIndex(p => p.BoxId);
            entity.HasIndex(p => new { p.BoxId, p.BoxSlot });

            entity.HasIndex(p => p.AttachedSaveId)
                .HasFilter("AttachedSaveId IS NOT NULL");
            entity.HasIndex(p => new { p.AttachedSaveId, p.AttachedSavePkmIdBase })
                .HasFilter("AttachedSaveId IS NOT NULL");

            entity.HasIndex(p => p.Filepath);
            entity.Property(p => p.Filepath)
                .IsRequired();

            entity.HasIndex(p => new { p.Species, p.Form, p.Gender });
            entity.HasIndex(p => new { p.Species, p.Form, p.Gender, p.IsShiny });

            entity.Property(p => p.Notes)
                .HasColumnType("TEXT");

            entity.Property(p => p.Tags)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, EntityJsonContext.Default.ListString),
                    v => string.IsNullOrWhiteSpace(v)
                        ? new List<string>()
                        : JsonSerializer.Deserialize(v, EntityJsonContext.Default.ListString) ?? new List<string>()
                )
                .HasColumnType("TEXT")
                .Metadata.SetValueComparer(new ValueComparer<List<string>>(
                    (c1, c2) => (c1 == null && c2 == null) || (c1 != null && c2 != null && c1.SequenceEqual(c2)),
                    c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
                    c => c.ToList()
                ));

            entity
                .HasOne(p => p.PkmFile)
                .WithOne()
                .HasForeignKey<PkmVariantEntity>(p => p.Filepath)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<PkmFileEntity>(entity =>
        {
            entity.HasKey(p => p.Filepath);
        });

        modelBuilder.Entity<InventoryItemEntity>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.HasIndex(p => p.ItemKey);
            entity.HasIndex(p => p.BoxId);
        });

        modelBuilder.Entity<DexFormEntity>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.HasIndex(p => p.Species);
            entity.HasIndex(p => p.Form);
            entity.HasIndex(p => p.Gender);
        });

        modelBuilder.Entity<MetaEntity>(entity =>
        {
            entity.HasKey(p => p.Key);
        });
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        TrackChangesToFlags();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        TrackChangesToFlags();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    /**
     * Pass tracked changes to flags
     */
    private void TrackChangesToFlags()
    {
        var trackEntries = ChangeTracker.Entries()
            .Where(entry => entry.State == EntityState.Added || entry.State == EntityState.Modified || entry.State == EntityState.Deleted);

        foreach (var entry in trackEntries)
        {
            switch (entry.Entity)
            {
                case BankEntity bank:
                    BanksFlags.Ids.Add(bank.Id);
                    break;
                case BoxEntity box:
                    BoxesFlags.Ids.Add(box.Id);
                    break;
                case PkmVariantEntity pkmVariant:
                    PkmVariantsFlags.Ids.Add(pkmVariant.Id);
                    DexFlags.Ids.Add(pkmVariant.Species.ToString());
                    if (entry.State == EntityState.Modified)
                    {
                        var oldEntity = (PkmVariantEntity)entry.OriginalValues.ToObject();
                        DexFlags.Ids.Add(oldEntity.Species.ToString());
                    }
                    break;
                case DexFormEntity dex:
                    DexFlags.Ids.Add(dex.Species.ToString());
                    break;
                case InventoryItemEntity item:
                    InventoryItemsFlags.Ids.Add(item.Id);
                    break;
            }
        }
    }
}
