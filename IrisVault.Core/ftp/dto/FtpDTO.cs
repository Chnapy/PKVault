namespace IrisVault.Core;

/**
 * A console (or any FTP server) where saves are fetched from and sent back to.
 */
public record FtpConsoleDTO(
    string Id,
    string Name,
    string Host,
    int Port,
    string User,
    string Password,
    bool Enabled,
    // minutes between two checks of the remote files, 0 = only when the app opens
    int SyncIntervalMinutes,
    FtpSaveDTO[] Saves
);

/**
 * One save of a console.
 * The newest remote file matching RemotePattern is downloaded to LocalDirectory/LocalFileName.
 * When the app writes this local file, it is sent back to RemoteDirectory/LocalFileName.
 */
public record FtpSaveDTO(
    string Id,
    string Label,
    string RemoteDirectory,
    // glob (* and ?) or regex between slashes, ex. "Gus - *.zip" or "/^Gus - .*\.zip$/"
    string RemotePattern,
    // when the remote file is a zip, file to extract from it (same pattern syntax), empty = keep the zip as is
    string? ZipEntryPattern,
    string LocalDirectory,
    string LocalFileName,
    bool UploadOnSave
)
{
    public string GetLocalPath() => MatcherUtil.NormalizePath(Path.Combine(
        Directory.GetCurrentDirectory(),
        LocalDirectory,
        LocalFileName
    ));
}

public enum FtpSyncState
{
    NEVER,
    DOWNLOADED,
    UP_TO_DATE,
    UPLOADED,
    SKIPPED_PENDING_ACTIONS,
    ERROR,
}

public record FtpSyncStatusDTO(
    string ConsoleId,
    string SaveId,
    FtpSyncState State,
    DateTime? Date,
    string? RemoteFile,
    string? Message
);
