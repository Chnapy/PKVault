using PKHeX.Core;

namespace IrisVault.Core;

public record SettingsDTO(
    Guid BuildID,
    RuntimeSystem RuntimeSystem,
    SourceProvider SourceProvider,
    bool FlatpakMigrated,
    string Version,
    string PkhexVersion,
    string AppDirectory,
    string SettingsPath,
    string UserId,
    SettingsMutableDTO SettingsMutable,
    bool IsDesktop = false,
    string? UpdateUrl = null,
    bool CanUpdateSettings = false,
    bool CanScanSaves = false,
    bool CanUploadSaves = false,
    bool CanDeleteSaves = false,
    bool CanCreateBackup = false,
    bool CanOpenFolder = false,
    bool CanUseDesktopFileExplorer = false,
    bool DemoMode = false
)
{
    public static bool IsScriptsContext { get; set; }

    public string SavesUploadsPath => "./saves-uploads/";

    public string GetStoragePath() => NormalizeSafePath(SettingsMutable.STORAGE_PATH);
    public string GetDbPath() => NormalizeSafePath(SettingsMutable.DB_PATH);
    public string GetBackupPath() => NormalizeSafePath(SettingsMutable.BACKUP_PATH);

    public LanguageID GetSafeLanguageID()
    {
        return GameLanguage.GetLanguage(GetLanguageForPKHeX());
    }

    public string GetLanguageOrDefault()
    {
        if (IsScriptsContext)
            return SettingsService.DefaultLanguage;
        return SettingsMutable.LANGUAGE ?? SettingsService.DefaultLanguage;
    }

    public string GetLanguageForPKHeX()
    {
        return GetLanguageForPKHeX(GetLanguageOrDefault());
    }

    public static string GetLanguageForPKHeX(string lang)
    {
        var index = GameLanguage.AllSupportedLanguages.ToArray()
            .Select(lang => lang.ToLower()).ToArray()
            .IndexOf(lang);

        if (index == -1)
            return SettingsService.DefaultLanguage;

        return GameLanguage.AllSupportedLanguages[index];
    }

    private static string NormalizeSafePath(string path) => MatcherUtil.NormalizePath(Path.Combine(
        Directory.GetCurrentDirectory(),
        path
    ));
}

public record SettingsMutableDTO(
    string DB_PATH,
    string[] SAVE_GLOBS,
    string[]? PKM_EXTERNAL_GLOBS,
    string STORAGE_PATH,
    string BACKUP_PATH,
    bool HIDE_CHEATS,
    bool SKIP_LEGALITY_CHECKS,
    Dictionary<uint, GameVersion>? SAVE_VERSION_OVERRIDES = null,
    Dictionary<uint, string>? SAVE_PATH_OVERRIDES = null,
    string LANGUAGE = "en",
    FtpConsoleDTO[]? FTP_CONSOLES = null
);

public enum RuntimeSystem
{
    UNKNOWN,
    DOCKER,
    WINDOWS,
    LINUX,
    STEAMDECK,
    MACOS,
    ANDROID,
}

public enum SourceProvider
{
    GithubRelease,
    Flathub,
}
