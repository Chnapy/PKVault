using System.Collections.Concurrent;
using System.IO.Compression;
using System.Text.Json.Serialization;
using Microsoft.Extensions.DependencyInjection;
using Serilog;

namespace IrisVault.Core;

[JsonSerializable(typeof(Dictionary<string, string>))]
[JsonSourceGenerationOptions(WriteIndented = true)]
public partial class FtpJsonContext : JsonSerializerContext
{
}

/**
 * Brings console saves through FTP: download when the app opens and periodically,
 * upload when the app writes the local save file.
 */
public class FtpSyncService(IServiceProvider sp, IFileIOService fileIOService, ISettingsService settingsService)
{
    // remote file signature already downloaded per save, persisted so a restart does not overwrite local edits with an unchanged remote file
    public static string StatePath => MatcherUtil.NormalizePath(Path.Combine(Directory.GetCurrentDirectory(), "./config/ftp-sync-state.json"));

    private static readonly SemaphoreSlim semaphore = new(1);

    private readonly ConcurrentDictionary<string, DateTime> lastCheckByConsole = [];
    private readonly ConcurrentDictionary<string, FtpSyncStatusDTO> statusBySave = [];

    // files changed by a download that could not reload the saves itself (startup), applied on next sync call
    private volatile bool pendingReload;

    private ISessionService sessionService => sp.GetRequiredService<ISessionService>();
    private ISavesLoadersService savesLoadersService => sp.GetRequiredService<ISavesLoadersService>();

    private static string GetKey(FtpConsoleDTO console, FtpSaveDTO save) => $"{console.Id}/{save.Id}";

    public FtpConsoleDTO[] GetConsoles() => settingsService.GetSettings().SettingsMutable.FTP_CONSOLES ?? [];

    public List<string> GetLocalPaths() => [.. GetConsoles()
        .Where(console => console.Enabled)
        .SelectMany(console => console.Saves)
        .Where(save => !string.IsNullOrWhiteSpace(save.LocalDirectory) && !string.IsNullOrWhiteSpace(save.LocalFileName))
        .Select(save => save.GetLocalPath())];

    public List<FtpSyncStatusDTO> GetStatus() => [.. statusBySave.Values];

    /**
     * Download every due save. Returns true when at least one local file changed.
     * Downloads are skipped while the session has pending actions (they would be lost).
     */
    public async Task<bool> DownloadAll(bool force, bool startup = false)
    {
        await semaphore.WaitAsync();
        try
        {
            var state = await ReadState();
            var changed = false;
            var now = DateTime.UtcNow;

            foreach (var console in GetConsoles())
            {
                if (!console.Enabled || string.IsNullOrWhiteSpace(console.Host))
                    continue;

                if (!force)
                {
                    if (console.SyncIntervalMinutes <= 0)
                        continue;

                    if (lastCheckByConsole.TryGetValue(console.Id, out var lastCheck)
                        && now - lastCheck < TimeSpan.FromMinutes(console.SyncIntervalMinutes))
                        continue;
                }

                lastCheckByConsole[console.Id] = now;

                if (console.Saves.Length == 0)
                    continue;

                // one connection per console, all its saves one after the other
                FtpClient client;
                try
                {
                    client = await FtpClient.Connect(console);
                }
                catch (Exception ex)
                {
                    Log.Error(ex, $"FTP connection failed, console={console.Name}");
                    foreach (var save in console.Saves)
                        SetStatus(console, save, FtpSyncState.ERROR, null, ex.Message);
                    continue;
                }

                await using (client)
                {
                    foreach (var save in console.Saves)
                    {
                        try
                        {
                            changed |= await DownloadSave(client, console, save, state, startup);
                        }
                        catch (Exception ex)
                        {
                            Log.Error(ex, $"FTP download failed, console={console.Name} save={save.Label}");
                            SetStatus(console, save, FtpSyncState.ERROR, null, ex.Message);

                            // the failure may leave the connection mid-command, the next save gets a clean one
                            try
                            {
                                await client.Reset();
                            }
                            catch (Exception resetEx)
                            {
                                Log.Warning(resetEx, $"FTP reconnection failed, console={console.Name}");
                            }
                        }
                    }
                }
            }

            await WriteState(state);

            if (changed && startup)
                pendingReload = true;

            return changed;
        }
        finally
        {
            semaphore.Release();
        }
    }

    private async Task<bool> DownloadSave(FtpClient client, FtpConsoleDTO console, FtpSaveDTO save, Dictionary<string, string> state, bool startup)
    {
        if (string.IsNullOrWhiteSpace(save.RemotePattern) || string.IsNullOrWhiteSpace(save.LocalFileName))
            return false;

        var key = GetKey(console, save);
        var localPath = save.GetLocalPath();

        var remote = await FindNewestRemote(client, save);
        if (remote == null)
        {
            SetStatus(console, save, FtpSyncState.ERROR, null, $"No remote file matches \"{save.RemotePattern}\" in \"{save.RemoteDirectory}\"");
            return false;
        }

        var signature = $"{remote.Value.Name}|{FtpClient.FormatDate(remote.Value.Date)}";

        if (state.TryGetValue(key, out var knownSignature) && knownSignature == signature && fileIOService.Exists(localPath))
        {
            SetStatus(console, save, FtpSyncState.UP_TO_DATE, remote.Value.Name, null);
            return false;
        }

        // at startup the session is not created yet, nothing can be pending
        if (!startup && !sessionService.HasEmptyActionList())
        {
            SetStatus(console, save, FtpSyncState.SKIPPED_PENDING_ACTIONS, remote.Value.Name, null);
            return false;
        }

        var data = await client.Download(save.RemoteDirectory, remote.Value.Name);

        if (!string.IsNullOrWhiteSpace(save.ZipEntryPattern))
        {
            data = ExtractZipEntry(data, save.ZipEntryPattern);
        }

        var unchanged = fileIOService.Exists(localPath)
            && (await fileIOService.ReadBytes(localPath)).AsSpan().SequenceEqual(data);

        if (!unchanged)
        {
            await fileIOService.WriteBytes(localPath, data);
            Log.Information($"FTP downloaded {console.Name}:{save.RemoteDirectory}/{remote.Value.Name} to {localPath}");
        }

        state[key] = signature;
        SetStatus(console, save, unchanged ? FtpSyncState.UP_TO_DATE : FtpSyncState.DOWNLOADED, remote.Value.Name, null);

        return !unchanged;
    }

    private static async Task<(string Name, DateTime? Date)?> FindNewestRemote(FtpClient client, FtpSaveDTO save)
    {
        var regex = FtpClient.PatternToRegex(save.RemotePattern);

        var names = (await client.ListFileNames(save.RemoteDirectory))
            .Where(name => regex.IsMatch(name))
            .ToList();

        if (names.Count == 0)
            return null;

        // one after the other: the server handles a single command at a time
        List<(string Name, DateTime? Date)> dated = [];
        foreach (var name in names)
            dated.Add((name, await client.GetModifiedDate(save.RemoteDirectory, name)));

        // newest by date, then by name (backup names usually carry the date)
        return dated
            .OrderByDescending(file => file.Date ?? DateTime.MinValue)
            .ThenByDescending(file => file.Name, StringComparer.OrdinalIgnoreCase)
            .First();
    }

    private static byte[] ExtractZipEntry(byte[] zipData, string entryPattern)
    {
        var regex = FtpClient.PatternToRegex(entryPattern);

        using var archive = new ZipArchive(new MemoryStream(zipData), ZipArchiveMode.Read);

        var entry = archive.Entries
            .Where(entry => entry.Name.Length > 0 && (regex.IsMatch(entry.Name) || regex.IsMatch(entry.FullName)))
            .OrderBy(entry => entry.FullName, StringComparer.OrdinalIgnoreCase)
            .FirstOrDefault()
            ?? throw new FileNotFoundException($"No file matches \"{entryPattern}\" inside the zip");

        using var entryStream = entry.Open();
        using var memory = new MemoryStream();
        entryStream.CopyTo(memory);
        return memory.ToArray();
    }

    /**
     * Called after the app wrote a save file: sends it back when it belongs to an FTP save.
     * Runs in background, the local write is never blocked by the network.
     */
    public void OnLocalSaveWritten(string path)
    {
        var normalizedPath = MatcherUtil.NormalizePath(Path.GetFullPath(path));

        var targets = GetConsoles()
            .Where(console => console.Enabled && !string.IsNullOrWhiteSpace(console.Host))
            .SelectMany(console => console.Saves
                .Where(save => save.UploadOnSave && !string.IsNullOrWhiteSpace(save.LocalFileName))
                .Where(save => string.Equals(save.GetLocalPath(), normalizedPath, StringComparison.OrdinalIgnoreCase))
                .Select(save => (Console: console, Save: save)))
            .ToList();

        foreach (var (console, save) in targets)
        {
            _ = Task.Run(() => UploadSave(console, save));
        }
    }

    public async Task UploadSave(FtpConsoleDTO console, FtpSaveDTO save)
    {
        await semaphore.WaitAsync();
        try
        {
            var data = await fileIOService.ReadBytes(save.GetLocalPath());
            await using var client = await FtpClient.Connect(console);

            await client.Upload(save.RemoteDirectory, save.LocalFileName, data);
            Log.Information($"FTP uploaded {save.GetLocalPath()} to {console.Name}:{save.RemoteDirectory}/{save.LocalFileName}");

            // when the uploaded name also matches the pattern, mark it as known so it is not downloaded back
            var state = await ReadState();
            var remote = await FindNewestRemote(client, save);
            if (remote != null && remote.Value.Name == save.LocalFileName)
            {
                state[GetKey(console, save)] = $"{remote.Value.Name}|{FtpClient.FormatDate(remote.Value.Date)}";
                await WriteState(state);
            }

            SetStatus(console, save, FtpSyncState.UPLOADED, save.LocalFileName, null);
        }
        catch (Exception ex)
        {
            Log.Error(ex, $"FTP upload failed, console={console.Name} save={save.Label}");
            SetStatus(console, save, FtpSyncState.ERROR, null, ex.Message);
        }
        finally
        {
            semaphore.Release();
        }
    }

    /**
     * Periodic check called by the frontend: downloads due saves and reloads them in the app.
     */
    public async Task<DataUpdateFlags> SyncAndReload(bool force)
    {
        DataUpdateFlags flags = new();

        var changed = await DownloadAll(force);

        if ((changed || pendingReload) && sessionService.HasEmptyActionList())
        {
            pendingReload = false;
            settingsService.RefreshSettings(flags);
            savesLoadersService.Clear();
            await sessionService.StartNewSession(checkInitialActions: true, flags);
        }

        return flags;
    }

    private void SetStatus(FtpConsoleDTO console, FtpSaveDTO save, FtpSyncState syncState, string? remoteFile, string? message)
    {
        statusBySave[GetKey(console, save)] = new(console.Id, save.Id, syncState, DateTime.UtcNow, remoteFile, message);
    }

    private async Task<Dictionary<string, string>> ReadState()
    {
        try
        {
            return await fileIOService.ReadJSONFile(StatePath, FtpJsonContext.Default.DictionaryStringString, []);
        }
        catch (Exception ex)
        {
            Log.Warning(ex, "FTP sync state unreadable, starting from scratch");
            return [];
        }
    }

    private Task WriteState(Dictionary<string, string> state) => fileIOService.WriteJSONFile(StatePath, FtpJsonContext.Default.DictionaryStringString, state);
}
