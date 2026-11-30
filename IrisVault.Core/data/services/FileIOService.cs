using System.Text.Json;
using System.Text.Json.Serialization.Metadata;
using System.IO.Compression;
using System.Text;
using PKHeX.Core;
using System.Collections.ObjectModel;
using System.IO.Abstractions;
using Serilog;

namespace IrisVault.Core;

public interface IFileIOService
{
    public MatcherUtil Matcher { get; }

    public Task<TValue> ReadJSONFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue defaultValue);
    public Task<TValue?> ReadJSONFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo);
    public TValue ReadJSONFileSync<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue defaultValue);
    public IArchive ReadZip(string path);
    public Task<string> ReadText(string path);
    public Task<byte[]> ReadBytes(string path);
    public byte[] ReadBytesSync(string path);
    public Task WriteBytes(string path, byte[] value);
    public Task WriteJSONFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue value);
    public Task WriteJSONGZipFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue value);
    public (bool TooSmall, bool TooBig) CheckGameFile(string path);
    public (bool TooSmall, bool TooBig) CheckGameFile(long length);
    public bool Exists(string path);
    public DateTime GetLastWriteTime(string path);
    public DateTime GetLastWriteTimeUtc(string path);
    public void Copy(string sourceFileName, string destFileName, bool overwrite);
    public void Move(string sourceFileName, string destFileName, bool overwrite);
    public bool Delete(string path);
    public void CreateDirectory(string path);
    public void CreateDirectoryIfAny(string path);
}

public class FileIOService(IFileSystem fileSystem) : IFileIOService
{
    private readonly MatcherUtil _matcher = new();
    public MatcherUtil Matcher => _matcher;

    public static bool IsScriptsContext { get; set; }

    public TValue ReadJSONFileSync<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue defaultValue)
    {
        path = NormalizePath(path);

        if (!Exists(path))
        {
            return defaultValue;
        }

        var json = fileSystem.File.ReadAllText(path);

        return JsonSerializer.Deserialize(json, jsonTypeInfo) ?? defaultValue;
    }

    public async Task<TValue> ReadJSONFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue defaultValue)
    {
        return await ReadJSONFile(path, jsonTypeInfo) ?? defaultValue;
    }

    public async Task<TValue?> ReadJSONFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo)
    {
        path = NormalizePath(path);

        if (!Exists(path))
        {
            return default;
        }

        using var fileStream = fileSystem.File.OpenRead(path);

        try
        {
            return await JsonSerializer.DeserializeAsync(fileStream, jsonTypeInfo);
        }
        catch (JsonException ex)
        {
            throw new JsonException($"JsonException with file {path}", ex);
        }
    }

    public IArchive ReadZip(string path)
    {
        path = NormalizePath(path);

        var fileStream = fileSystem.File.OpenRead(path);
        var zip = new ZipArchive(fileStream);
        return new Archive(zip, fileSystem);
    }

    public async Task<string> ReadText(string path)
    {
        path = NormalizePath(path);

        return await fileSystem.File.ReadAllTextAsync(path);
    }

    public Task<byte[]> ReadBytes(string path)
    {
        path = NormalizePath(path);

        return fileSystem.File.ReadAllBytesAsync(path);
    }

    public byte[] ReadBytesSync(string path)
    {
        path = NormalizePath(path);

        return fileSystem.File.ReadAllBytes(path);
    }

    public async Task WriteBytes(string path, byte[] value)
    {
        path = NormalizePath(path);

        CreateDirectoryIfAny(path);

        await fileSystem.File.WriteAllBytesAsync(path, value);
    }

    public async Task WriteJSONFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue value)
    {
        path = NormalizePath(path);

        CreateDirectoryIfAny(path);

        using var fileStream = fileSystem.File.Create(path);
        await JsonSerializer.SerializeAsync(
            fileStream,
            value,
            jsonTypeInfo
        );
    }

    public async Task WriteJSONGZipFile<TValue>(string path, JsonTypeInfo<TValue> jsonTypeInfo, TValue value)
    {
        path = NormalizePath(path);

        CreateDirectoryIfAny(path);

        string json = JsonSerializer.Serialize(value, jsonTypeInfo);

        using var originalFileStream = new MemoryStream(Encoding.UTF8.GetBytes(json));
        using var compressedFileStream = fileSystem.File.Create(path);
        using var compressionStream = new GZipStream(compressedFileStream, CompressionLevel.Optimal);

        await originalFileStream.CopyToAsync(compressionStream);
    }

    public (bool TooSmall, bool TooBig) CheckGameFile(string path)
    {
        path = NormalizePath(path);

        var fi = fileSystem.FileInfo.New(path);

        return CheckGameFile(fi.Length);
    }

    public (bool TooSmall, bool TooBig) CheckGameFile(long length)
    {
        return (
            TooSmall: FileUtil.IsFileTooSmall(length),
            TooBig: FileUtil.IsFileTooBig(length)
        );
    }

    public bool Exists(string path)
    {
        path = NormalizePath(path);

        return fileSystem.File.Exists(path);
    }

    public DateTime GetLastWriteTime(string path)
    {
        path = NormalizePath(path);

        return fileSystem.File.GetLastWriteTime(path);
    }

    public DateTime GetLastWriteTimeUtc(string path)
    {
        path = NormalizePath(path);

        return fileSystem.File.GetLastWriteTimeUtc(path);
    }

    public void Copy(string sourceFileName, string destFileName, bool overwrite)
    {
        sourceFileName = NormalizePath(sourceFileName);
        destFileName = NormalizePath(destFileName);

        fileSystem.File.Copy(sourceFileName, destFileName, overwrite);
    }

    public void Move(string sourceFileName, string destFileName, bool overwrite)
    {
        sourceFileName = NormalizePath(sourceFileName);
        destFileName = NormalizePath(destFileName);

        fileSystem.File.Move(sourceFileName, destFileName, overwrite);
    }

    public bool Delete(string path)
    {
        path = NormalizePath(path);

        if (Exists(path))
        {
            fileSystem.File.Delete(path);
            return true;
        }

        if (fileSystem.Directory.Exists(path))
        {
            fileSystem.Directory.Delete(path, true);
            return true;
        }

        return false;
    }

    public void CreateDirectory(string path)
    {
        path = NormalizePath(path);

        fileSystem.Directory.CreateDirectory(path);
    }

    public void CreateDirectoryIfAny(string path)
    {
        path = NormalizePath(path);

        var directoryPath = Path.GetDirectoryName(path);
        if (!string.IsNullOrWhiteSpace(directoryPath))
        {
            CreateDirectory(directoryPath);
        }
    }

    public static string NormalizePath(string path)
    {
        if (IsScriptsContext)
            return path;

        var prefix = Directory.GetCurrentDirectory();

        return path.StartsWith(prefix) ? path : Path.Combine(prefix, path);
    }
}

public delegate Stream OpenWriteStream(string path, bool overwrite);

public interface IArchive : IDisposable
{
    public ReadOnlyCollection<IArchiveEntry> Entries { get; }
}

public interface IArchiveEntry
{
    public string Name { get; }
    public string FullName { get; }

    public Task<string> GetContent();
    public void ExtractToFile(string destinationFileName, bool overwrite);
}

public class Archive(ZipArchive archive, OpenWriteStream openWrite) : IArchive
{
    public ReadOnlyCollection<IArchiveEntry> Entries => [..archive.Entries
        .Select(entry => new ArchiveEntry(entry, openWrite))];

    public Archive(ZipArchive archive, IFileSystem fileSystem)
        : this(archive, (path, overwrite) => ArchiveEntry.OpenOnFileSystem(fileSystem, path, overwrite))
    { }

    public void Dispose()
    {
        archive.Dispose();
    }
}

public class ArchiveEntry(ZipArchiveEntry entry, OpenWriteStream openWrite) : IArchiveEntry
{
    public string Name => entry.Name;
    public string FullName => entry.FullName;

    public async Task<string> GetContent()
    {
        using var entryStream = await entry.OpenAsync();
        using var fileReader = new StreamReader(entryStream);
        return await fileReader.ReadToEndAsync();
    }

    public void ExtractToFile(string destinationFileName, bool overwrite)
    {
        destinationFileName = FileIOService.NormalizePath(destinationFileName);

        Log.Debug($"Extract archive entry {FullName} -> {destinationFileName} (overwrite={overwrite})");

        using var fs = openWrite(destinationFileName, overwrite);
        using var entryStream = entry.Open();
        entryStream.CopyTo(fs);
    }

    public static Stream OpenOnFileSystem(IFileSystem fileSystem, string path, bool overwrite)
    {
        var directoryPath = Path.GetDirectoryName(path);
        if (!string.IsNullOrWhiteSpace(directoryPath))
        {
            fileSystem.Directory.CreateDirectory(directoryPath);
        }

        return fileSystem.FileStream.New(path, new FileStreamOptions()
        {
            Access = FileAccess.Write,
            Mode = overwrite ? FileMode.Create : FileMode.CreateNew,
            Share = FileShare.None,
            BufferSize = 0x4000 // 16K
        });
    }
}
