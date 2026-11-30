using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using Microsoft.Extensions.DependencyInjection;
using PKHeX.Core;
using Serilog;

namespace IrisVault.Core;

public interface ISettingsService
{
    public Task UpdateSettings(SettingsMutableDTO settingsMutable, bool restartSession, bool scanSaves, DataUpdateFlags flags);
    public Task UpdateSettingsSimple(SettingsMutableDTO settingsMutable, string userId, DataUpdateFlags? flags = null);
    public Task<SettingsDTO> GetSettingsWithUserId();
    public SettingsDTO GetSettings();
    public SettingsDTO RefreshSettings(DataUpdateFlags flags);
    public (bool RestartSession, bool ScanSaves) GetUpdateDiff(SettingsMutableDTO updatedSettingsMutable, DataUpdateFlags flags);
}

/**
 * App settings read, create and update.
 */
public class SettingsService(IServiceProvider sp) : ISettingsService
{
    public static string FilePath => MatcherUtil.NormalizePath(Path.Combine(Directory.GetCurrentDirectory(), "./config/irisvault.json"));
    public static readonly string DefaultLanguage = "en";
    public static readonly string[] AllowedLanguages = [DefaultLanguage, "fr", "de", "es", "es-419", "pt-br", "zh-hant", "it"]; //GameLanguage.AllSupportedLanguages.ToArray();
    private static readonly SemaphoreSlim semaphore = new(1);

    // public static string[] ProgramArgs = [];
    public static string AppDirectory = GetAppDirectory();
    public static readonly RuntimeSystem RuntimeSystem = GetRuntimeSystem();
    public static bool FlatpakMigrated = false;

    private IFileIOService fileIOService => sp.GetRequiredService<IFileIOService>();
    private ISessionService sessionService => sp.GetRequiredService<ISessionService>();
    private ISavesLoadersService savesLoadersService => sp.GetRequiredService<ISavesLoadersService>();

    private SettingsDTO? BaseSettings;

    public async Task UpdateSettings(SettingsMutableDTO settingsMutable, bool restartSession, bool scanSaves, DataUpdateFlags flags)
    {
        using var scope = sp.CreateScope();

        var userId = string.IsNullOrEmpty(BaseSettings?.UserId)
            ? await scope.ServiceProvider.GetRequiredService<IMetaLoader>().GetUserId()
            : BaseSettings.UserId;

        await UpdateSettingsSimple(settingsMutable, userId, flags);
        flags.Settings = true;

        if (restartSession)
        {
            await sessionService.StartNewSession(checkInitialActions: true, flags);

            if (!sessionService.HasEmptyActionList())
            {
                await sessionService.PersistSession(scope);
                await sessionService.StartNewSession(checkInitialActions: false, flags);
            }
        }
        else if (scanSaves)
        {
            await savesLoadersService.Setup(flags);
        }
    }

    public async Task UpdateSettingsSimple(SettingsMutableDTO settingsMutable, string userId, DataUpdateFlags? flags = null)
    {
        await fileIOService.WriteJSONFile(
            FilePath,
            SettingsMutableDTOJsonContext.Default.SettingsMutableDTO,
            settingsMutable
        );

        BaseSettings = ReadBaseSettings(flags) with
        {
            UserId = userId
        };
    }

    /**
     * Make a diff between current settings and updated ones.
     * Update flags following changed settings.
     * 
     * Returns if session should be restarted or persisted.
     */
    public (bool RestartSession, bool ScanSaves) GetUpdateDiff(SettingsMutableDTO updatedSettingsMutable, DataUpdateFlags flags)
    {
        var currentSettingsMutable = ReadBaseSettings().SettingsMutable;

        static string GetArrayChecksum(string[]? arr) => string.Join('|', (arr ?? []).ToArray().Order());

        static string GetSaveVersionOverridesChecksum(IDictionary<uint, GameVersion>? saveVersionOverrides) => GetArrayChecksum([
            ..saveVersionOverrides?.Keys.Order().Select(k => k.ToString()) ?? [],
            ..saveVersionOverrides?.Values.Order().Select(v => ((byte)v).ToString()) ?? [],
        ]);

        static string GetSavePathOverridesChecksum(IDictionary<uint, string>? savePathOverrides) => GetArrayChecksum([
            ..savePathOverrides?.Keys.Order().Select(k => k.ToString()) ?? [],
            ..savePathOverrides?.Values.Order().ToArray() ?? [],
        ]);

        bool restartSession = false;
        bool scanSaves = false;

        var hasPathChanges = currentSettingsMutable.DB_PATH != updatedSettingsMutable.DB_PATH
            || currentSettingsMutable.STORAGE_PATH != updatedSettingsMutable.STORAGE_PATH
            || currentSettingsMutable.BACKUP_PATH != updatedSettingsMutable.BACKUP_PATH
            || GetArrayChecksum(currentSettingsMutable.SAVE_GLOBS) != GetArrayChecksum(updatedSettingsMutable.SAVE_GLOBS)
            || GetArrayChecksum(currentSettingsMutable.PKM_EXTERNAL_GLOBS) != GetArrayChecksum(updatedSettingsMutable.PKM_EXTERNAL_GLOBS);

        if (hasPathChanges)
        {
            restartSession = true;
        }

        var hasLanguageChange = currentSettingsMutable.LANGUAGE != updatedSettingsMutable.LANGUAGE;

        if (hasLanguageChange)
        {
            // for save language overrides (G1 to G3)
            scanSaves = true;

            flags.StaticData = true;
            flags.MainPkmVariants.All = true;
            flags.SaveInfos = true;
            flags.Saves.All = true;
        }

        var hasLegalityChanges = currentSettingsMutable.SKIP_LEGALITY_CHECKS != updatedSettingsMutable.SKIP_LEGALITY_CHECKS;

        if (hasLegalityChanges)
        {
            flags.MainPkmVariants.All = true;
            flags.Saves.All = true;
        }

        var hasSaveVersionOverridesChange = GetSaveVersionOverridesChecksum(currentSettingsMutable.SAVE_VERSION_OVERRIDES)
            != GetSaveVersionOverridesChecksum(updatedSettingsMutable.SAVE_VERSION_OVERRIDES);

        if (hasSaveVersionOverridesChange)
        {
            flags.SaveInfos = true;
        }

        var hasSavePathOverridesChange = GetSavePathOverridesChecksum(currentSettingsMutable.SAVE_PATH_OVERRIDES)
            != GetSavePathOverridesChecksum(updatedSettingsMutable.SAVE_PATH_OVERRIDES);

        if (hasSavePathOverridesChange)
        {
            scanSaves = true;
        }

        // FTP saves are scanned too: a new local path means a save to load
        static string GetFtpLocalPathsChecksum(FtpConsoleDTO[]? consoles) => GetArrayChecksum([
            ..(consoles ?? []).Where(c => c.Enabled).SelectMany(c => c.Saves).Select(s => s.GetLocalPath()),
        ]);

        var hasFtpLocalPathsChange = GetFtpLocalPathsChecksum(currentSettingsMutable.FTP_CONSOLES)
            != GetFtpLocalPathsChecksum(updatedSettingsMutable.FTP_CONSOLES);

        if (hasFtpLocalPathsChange)
        {
            scanSaves = true;
        }

        return (restartSession, scanSaves);
    }

    public async Task<SettingsDTO> GetSettingsWithUserId()
    {
        await semaphore.WaitAsync();
        try
        {
            var scope = sp.CreateScope();

            // DB use is required to avoid rare first-run app crash after language selection
            // trigger DB creation, migration etc
            var userId = await scope.ServiceProvider.GetRequiredService<IMetaLoader>().GetUserId();

            BaseSettings = GetSettings() with
            {
                UserId = userId
            };
        }
        finally
        {
            semaphore.Release();
        }

        return BaseSettings;
    }

    public SettingsDTO GetSettings()
    {
        if (BaseSettings == null)
        {
            return RefreshSettings();
        }

        return BaseSettings with
        {
            CanUpdateSettings = !EnvUtil.DEMO_MODE && sessionService.HasEmptyActionList(),
            CanScanSaves = sessionService.HasEmptyActionList(),
            CanCreateBackup = !EnvUtil.DEMO_MODE,
        };
    }

    public SettingsDTO RefreshSettings(DataUpdateFlags? flags = null)
    {
        BaseSettings = ReadBaseSettings(flags);

        return BaseSettings with
        {
            CanUpdateSettings = sessionService.HasEmptyActionList(),
            CanScanSaves = sessionService.HasEmptyActionList()
        };
    }

    private static string GetAppDirectory()
    {
        if (RuntimeInformation.IsOSPlatform(OSPlatform.Linux))
        {
            return Path.GetFullPath(
                // expected in Docker monolith context
                EnvUtil.IRISVAULT_PATH
                // expected in flatpak context
                ?? EnvUtil.XDG_DATA_HOME
                // expected in all other linux contexts
                ?? Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments)
                    ?? "~/",
                    "irisvault"
                )
            );
        }

        if (RuntimeInformation.IsOSPlatform(OSPlatform.OSX))
        {
            return Path.GetFullPath(
                Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments)
                    ?? "~/",
                    "irisvault"
                )
            );
        }

        if (GetRuntimeSystem() == RuntimeSystem.ANDROID)
            return AppDomain.CurrentDomain.BaseDirectory;

        var exePath = System.Diagnostics.Process.GetCurrentProcess().MainModule?.FileName;
        var exeDirectory = exePath != null ? Path.GetDirectoryName(exePath) : null;

        return Path.GetFullPath(exeDirectory
            ?? AppDomain.CurrentDomain.BaseDirectory);
    }

    public static (Guid BuildID, string Version) GetBuildInfo()
    {
        var assembly = Assembly.GetExecutingAssembly();
        return (
            BuildID: assembly.ManifestModule.ModuleVersionId,
            Version: assembly.GetName().Version?.ToString(3) ?? ""
        );
    }

    private SettingsDTO ReadBaseSettings(DataUpdateFlags? flags = null)
    {
        var mutableDto = fileIOService.ReadJSONFileSync(
            FilePath,
            SettingsMutableDTOJsonContext.Default.SettingsMutableDTO,
            GetDefaultSettingsMutable()
        );

        var languageId = GameLanguage.GetLanguage(
            SettingsDTO.GetLanguageForPKHeX(mutableDto.LANGUAGE)
        );

        SaveLanguage.OverrideLanguageGen1 = languageId;
        SaveLanguage.OverrideLanguageGen2 = languageId;
        SaveLanguage.OverrideLanguageGen3RS = languageId;
        SaveLanguage.OverrideLanguageGen3FRLG = languageId;

        flags?.Settings = true;

        var (BuildID, Version) = GetBuildInfo();

        var sourceProvider = GetSourceProvider();

        var isDesktop = RuntimeSystem != RuntimeSystem.DOCKER;

        var updateUrl = sourceProvider == SourceProvider.GithubRelease
            ? "https://github.com/KaoreSactra/Iris-Vault/releases/latest"
            : null;

        var canUploadSaves = !isDesktop;
        var canDeleteSaves = !isDesktop;
        var canOpenFolder = isDesktop && RuntimeSystem != RuntimeSystem.ANDROID;
        var canUseDesktopFileExplorer = isDesktop;// && runtimeSystem != RuntimeSystem.ANDROID;

        return new(
            BuildID,
            RuntimeSystem,
            SourceProvider: sourceProvider,
            FlatpakMigrated: FlatpakMigrated,
            Version,
            PkhexVersion: Assembly.GetAssembly(typeof(PKHeX.Core.PKM))?.GetName().Version?.ToString(3) ?? "",
            AppDirectory: MatcherUtil.NormalizePath(Directory.GetCurrentDirectory()),
            SettingsPath: FilePath,
            UserId: "", // should be defined later
            SettingsMutable: mutableDto,

            IsDesktop: isDesktop,
            UpdateUrl: updateUrl,
            CanUploadSaves: canUploadSaves,
            CanDeleteSaves: canDeleteSaves,
            CanOpenFolder: canOpenFolder,
            CanUseDesktopFileExplorer: canUseDesktopFileExplorer,
            CanUpdateSettings: false,
            CanScanSaves: false,
            CanCreateBackup: false,
            DemoMode: EnvUtil.DEMO_MODE
        );
    }

    private static RuntimeSystem GetRuntimeSystem()
    {
#if DEBUG
        if (System.Diagnostics.Process.GetCurrentProcess().MainModule?.ModuleName == "IrisVault.Backend.exe")
            return RuntimeSystem.DOCKER;
#endif

        if (!string.IsNullOrEmpty(EnvUtil.IRISVAULT_PATH))
            return RuntimeSystem.DOCKER;

        if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows))
            return RuntimeSystem.WINDOWS;

        if (RuntimeInformation.IsOSPlatform(OSPlatform.OSX))
            return RuntimeSystem.MACOS;

        if (RuntimeInformation.OSDescription.Contains("android", StringComparison.CurrentCultureIgnoreCase))
            return RuntimeSystem.ANDROID;

        if (RuntimeInformation.IsOSPlatform(OSPlatform.Linux))
        {
            static bool IsSteamDeck()
            {
                try
                {
                    var osReleasePath = "/etc/os-release";
                    if (!File.Exists(osReleasePath))
                    {
                        // fallback
                        osReleasePath = "/usr/lib/os-release";
                        if (!File.Exists(osReleasePath))
                            return false;
                    }

                    foreach (var line in File.ReadLines(osReleasePath))
                    {
                        if (line.StartsWith("ID="))
                        {
                            var id = line.Split('=')[1].Trim('"');
                            if (id == "steamos")
                                return true;
                        }

                        if (line.StartsWith("NAME="))
                        {
                            var name = line.Split('=')[1].Trim('"');
                            if (name == "SteamOS")
                                return true;
                        }

                        if (line.StartsWith("VERSION_ID="))
                        {
                            var version = line.Split('=')[1].Trim('"');
                            if (version.Contains("steamdeck"))
                                return true;
                        }
                    }
                }
                catch (Exception ex)
                {
                    Log.Error(ex, "Exception during is-steamdeck check");
                }

                try
                {
                    var hostname = Dns.GetHostName().ToLower();
                    if (hostname.Contains("steamdeck"))
                        return true;
                }
                catch (Exception ex)
                {
                    Log.Error(ex, "Exception during is-steamdeck hostname check");
                }

                return false;
            }

            if (IsSteamDeck())
                return RuntimeSystem.STEAMDECK;

            return RuntimeSystem.LINUX;
        }

        return RuntimeSystem.UNKNOWN;
    }

    private static SourceProvider GetSourceProvider()
    {
        if (IsFlatpak() && File.Exists("/app/manifest.json"))
        {
            return SourceProvider.Flathub;
        }

        return SourceProvider.GithubRelease;
    }

    // Migrate Flatpak org.chnapy.pkvault -> io.github.kaoresactra.irisvault, if relevant
    public static void FlatpakMigrateIfAny()
    {
        var dataToMigrate = GetFlatpakDataToMigrate();
        if (dataToMigrate.Length == 0)
            return;

        foreach (var (_, SrcPath, DestPath) in dataToMigrate)
        {
            DirectoryUtil.CopyDirectoryRecursive(SrcPath, DestPath);
        }
        Log.Logger.Debug("Flatpak migration complete");

        FlatpakMigrated = true;
    }

    private static (string Folder, string SrcPath, string DestPath)[] GetFlatpakDataToMigrate()
    {
        if (!IsFlatpak())
        {
            return [];
        }

        var dbAlreadyExists = File.Exists(
            MatcherUtil.NormalizePath(Path.Combine(
                Directory.GetCurrentDirectory(),
                GetDefaultSettingsMutable().DB_PATH,
                "irisvault.db"
            ))
        );
        if (dbAlreadyExists)
        {
            return [];
        }

        var dataPath = Path.Combine(MatcherUtil.NormalizePath(Directory.GetCurrentDirectory()), "../../org.chnapy.pkvault/data");
        if (!Directory.Exists(dataPath))
        {
            return [];
        }

        var data = Directory.EnumerateDirectories(dataPath).Select(sourceDir =>
        {
            var folder = Path.GetFileName(sourceDir);

            return (
                Folder: folder,
                SrcPath: sourceDir,
                DestPath: MatcherUtil.NormalizePath(Path.Combine(Directory.GetCurrentDirectory(), folder))
            );
        }).ToArray();

        Log.Debug($"Flatpak migrate from org.chnapy.pkvault - {data.Length} folders to migrate:\n{string.Join('\n', data
                .Select(f => $"{f.Folder} -- {f.SrcPath} -> {f.DestPath}")
            )}");

        return data;
    }

    public static bool IsFlatpak()
    {
        return !string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("FLATPAK_ID"));
    }

    public static readonly string DefaultSavePath = "./pokemon-emerald-sample.sav";

    private static SettingsMutableDTO GetDefaultSettingsMutable()
    {
        static string GetLanguage()
        {
            var uiCulture = System.Globalization.CultureInfo.CurrentUICulture;

            var langWithCountry = uiCulture.Name.ToLower();
            if (AllowedLanguages.Contains(langWithCountry))
                return langWithCountry;

            var langOnly = uiCulture.TwoLetterISOLanguageName;
            if (AllowedLanguages.Contains(langOnly))
                return langOnly;

            return DefaultLanguage;
        }

        var language = GetLanguage();

        SettingsMutableDTO settings;

#if DEBUG
        settings = new(
            LANGUAGE: language,
            DB_PATH: "./tmp/db",
            SAVE_GLOBS: [DefaultSavePath],
            PKM_EXTERNAL_GLOBS: [],
            STORAGE_PATH: "./tmp/storage",
            BACKUP_PATH: "./tmp/backup",
            HIDE_CHEATS: false,
            SKIP_LEGALITY_CHECKS: false
        );
#else
        settings = new(
            LANGUAGE: language,
            DB_PATH: "./db",
            SAVE_GLOBS: [DefaultSavePath],
            PKM_EXTERNAL_GLOBS: [],
            STORAGE_PATH: "./storage",
            BACKUP_PATH: "./backup",
            HIDE_CHEATS: false,
            SKIP_LEGALITY_CHECKS: false
        );
#endif

        return settings;
    }
}
