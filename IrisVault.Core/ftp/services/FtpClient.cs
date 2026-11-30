using System.Globalization;
using System.Net.Sockets;
using System.Text;
using System.Text.RegularExpressions;
using Serilog;

namespace IrisVault.Core;

public class FtpException(int code, string message) : Exception(message)
{
    public int Code { get; } = code;
}

/**
 * Minimal FTP client working on ONE control connection, commands run one after the other, passive mode.
 * Console FTP servers (sys-ftpd and alike) accept a single connection at a time:
 * a second simultaneous one is reset, and right after a session ends the next connect may be refused for a moment.
 */
public sealed partial class FtpClient : IAsyncDisposable
{
    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(30);
    // a console out of data sockets may never answer RETR/STOR, no need to wait the full timeout
    private static readonly TimeSpan TransferStartTimeout = TimeSpan.FromSeconds(10);
    private static readonly int ConnectAttempts = 5;
    private static readonly TimeSpan ConnectRetryDelay = TimeSpan.FromSeconds(2);

    private readonly FtpConsoleDTO console;
    private TcpClient control = new();
    private NetworkStream stream = null!;
    private StreamReader reader = null!;

    private FtpClient(FtpConsoleDTO console)
    {
        this.console = console;
    }

    private string Host => console.Host.Trim();
    private int Port => console.Port > 0 ? console.Port : 21;

    public static async Task<FtpClient> Connect(FtpConsoleDTO console)
    {
        Exception? lastError = null;

        for (var attempt = 1; attempt <= ConnectAttempts; attempt++)
        {
            var client = new FtpClient(console);
            try
            {
                await client.Open();
                return client;
            }
            catch (Exception ex) when (ex is SocketException or IOException or FtpException or OperationCanceledException)
            {
                lastError = ex;
                await client.DisposeAsync();
                Log.Debug($"FTP connect attempt {attempt}/{ConnectAttempts} to {console.Host}:{console.Port} failed: {ex.Message}");

                if (attempt < ConnectAttempts)
                    await Task.Delay(ConnectRetryDelay);
            }
        }

        throw new IOException($"Cannot connect to {console.Host}:{console.Port} ({lastError?.Message})", lastError);
    }

    /**
     * Fresh session, after an error left the connection in an unknown state.
     */
    public async Task Reset()
    {
        await Close();
        await Reopen();
    }

    private async Task Reopen()
    {
        control = new();
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                await Open();
                return;
            }
            catch (Exception ex) when (attempt < ConnectAttempts && ex is SocketException or IOException or FtpException or OperationCanceledException)
            {
                control.Dispose();
                control = new();
                await Task.Delay(ConnectRetryDelay);
            }
        }
    }

    private async Task Open()
    {
        using var cts = new CancellationTokenSource(Timeout);
        await control.ConnectAsync(Host, Port, cts.Token);

        stream = control.GetStream();
        stream.ReadTimeout = (int)Timeout.TotalMilliseconds;
        stream.WriteTimeout = (int)Timeout.TotalMilliseconds;
        reader = new StreamReader(stream, new UTF8Encoding(false));

        await Expect(await ReadResponse(), 220);

        var anonymous = string.IsNullOrEmpty(console.User);
        var (userCode, userText) = await Command($"USER {(anonymous ? "anonymous" : console.User)}");
        if (userCode == 331)
            await Expect(await Command($"PASS {(anonymous ? "anonymous@" : console.Password)}"), 230, 202);
        else
            await Expect((userCode, userText), 230);

        await Expect(await Command("TYPE I"), 200);
        // optional, file names with accents
        await Command("OPTS UTF8 ON");
    }

    public static string JoinPath(string remoteDirectory, string fileName)
    {
        var dir = "/" + remoteDirectory.Replace('\\', '/').Trim('/');
        return dir == "/" ? $"/{fileName}" : $"{dir}/{fileName}";
    }

    public async Task<List<string>> ListFileNames(string remoteDirectory)
    {
        var dir = "/" + remoteDirectory.Replace('\\', '/').Trim('/');

        // STAT answers on the control connection: no data connection, which consoles have very few of
        var (statCode, statText) = await Command($"STAT {dir}");
        if (statCode is 211 or 212 or 213)
        {
            var lines = statText.Split('\n').Skip(1).ToList();
            var names = lines
                .Select(line => StatFileLineRegex().Match(line.TrimEnd('\r')))
                .Where(match => match.Success)
                .Select(match => match.Groups["name"].Value)
                .ToList();

            // only a header and an end line, or real files found
            // trusted as soon as it looks like a listing (files or folders), or the folder is empty
            if (names.Count > 0 || lines.Count <= 1 || lines.Any(line => StatEntryLineRegex().IsMatch(line)))
                return names;
        }
        else if (statCode == 550)
        {
            throw new FtpException(550, $"Remote folder not found: {dir}");
        }

        byte[] data;
        try
        {
            data = await ReadData($"NLST {dir}");
        }
        catch (FtpException ex) when (ex.Code == 550)
        {
            throw new FtpException(550, $"Remote folder not found: {dir}");
        }

        return [.. Encoding.UTF8.GetString(data)
            .Split(['\r', '\n'], StringSplitOptions.RemoveEmptyEntries)
            // some servers answer with full paths
            .Select(line => line.Replace('\\', '/').Split('/').Last().Trim())
            .Where(name => name.Length > 0 && name != "." && name != "..")];
    }

    public async Task<DateTime?> GetModifiedDate(string remoteDirectory, string fileName)
    {
        var (code, text) = await Command($"MDTM {JoinPath(remoteDirectory, fileName)}");
        if (code != 213)
            return null;

        var value = text.Trim();
        // "20261130070444" or "20261130070444.123"
        var dot = value.IndexOf('.');
        if (dot > 0)
            value = value[..dot];

        return DateTime.TryParseExact(value, "yyyyMMddHHmmss", CultureInfo.InvariantCulture,
            DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal, out var date)
            ? date
            : null;
    }

    public Task<byte[]> Download(string remoteDirectory, string fileName) => WithDataRetry(() => ReadData($"RETR {JoinPath(remoteDirectory, fileName)}"));

    public Task Upload(string remoteDirectory, string fileName, byte[] data) => WithDataRetry(async () =>
    {
        await UploadOnce(remoteDirectory, fileName, data);
        return true;
    });

    /**
     * Consoles run out of data sockets after a few transfers (451/425) and only free them later, on a new session.
     * Reconnect and try again with a growing delay.
     */
    private async Task<T> WithDataRetry<T>(Func<Task<T>> action)
    {
        var delays = new[] { TimeSpan.FromSeconds(3), TimeSpan.FromSeconds(8), TimeSpan.FromSeconds(15) };

        for (var attempt = 0; ; attempt++)
        {
            try
            {
                return await action();
            }
            catch (Exception ex) when (attempt < delays.Length
                && (ex is FtpException { Code: 421 or 425 or 426 or 451 or 503 } or IOException or SocketException or OperationCanceledException))
            {
                Log.Debug($"FTP data transfer failed ({ex.Message}), new session in {delays[attempt].TotalSeconds}s");

                await Close();
                await Task.Delay(delays[attempt]);
                await Reopen();
            }
        }
    }

    private async Task UploadOnce(string remoteDirectory, string fileName, byte[] data)
    {
        using var dataClient = await OpenDataConnection();

        await Expect(await Command($"STOR {JoinPath(remoteDirectory, fileName)}", TransferStartTimeout), 125, 150);

        using (var dataStream = dataClient.GetStream())
        {
            dataStream.WriteTimeout = (int)Timeout.TotalMilliseconds;
            await dataStream.WriteAsync(data);
            await dataStream.FlushAsync();
        }
        dataClient.Close();

        await Expect(await ReadResponse(), 226, 250);
    }

    private async Task<byte[]> ReadData(string command)
    {
        using var dataClient = await OpenDataConnection();

        await Expect(await Command(command, TransferStartTimeout), 125, 150);

        using var memory = new MemoryStream();
        using (var dataStream = dataClient.GetStream())
        {
            dataStream.ReadTimeout = (int)Timeout.TotalMilliseconds;
            await dataStream.CopyToAsync(memory);
        }
        dataClient.Close();

        await Expect(await ReadResponse(), 226, 250);

        return memory.ToArray();
    }

    private async Task<TcpClient> OpenDataConnection()
    {
        var (code, text) = await Command("PASV");
        await Expect((code, text), 227);

        var match = PasvRegex().Match(text);
        if (!match.Success)
            throw new FtpException(code, $"Unexpected PASV answer: {text}");

        var numbers = match.Groups.Values.Skip(1).Select(g => int.Parse(g.Value, CultureInfo.InvariantCulture)).ToArray();
        var port = numbers[4] * 256 + numbers[5];

        // the reported IP is often wrong behind NAT or 0.0.0.0, the control host is reliable
        var dataClient = new TcpClient();
        using var cts = new CancellationTokenSource(Timeout);
        await dataClient.ConnectAsync(Host, port, cts.Token);
        return dataClient;
    }

    private async Task<(int Code, string Text)> Command(string command, TimeSpan? timeout = null)
    {
        var bytes = Encoding.UTF8.GetBytes(command + "\r\n");
        await stream.WriteAsync(bytes);
        await stream.FlushAsync();
        return await ReadResponse(timeout);
    }

    private async Task<(int Code, string Text)> ReadResponse(TimeSpan? timeout = null)
    {
        using var cts = new CancellationTokenSource(timeout ?? Timeout);

        var line = await reader.ReadLineAsync(cts.Token)
            ?? throw new IOException("FTP connection closed by the server");

        if (line.Length < 3 || !int.TryParse(line[..3], CultureInfo.InvariantCulture, out var code))
            throw new IOException($"Unexpected FTP answer: {line}");

        var text = new StringBuilder(line.Length > 4 ? line[4..] : "");

        // multi-line answer: "211-..." until "211 ..."
        if (line.Length > 3 && line[3] == '-')
        {
            var end = $"{line[..3]} ";
            string? next;
            do
            {
                next = await reader.ReadLineAsync(cts.Token) ?? throw new IOException("FTP connection closed by the server");
                text.Append('\n').Append(next);
            } while (!next.StartsWith(end));
        }

        return (code, text.ToString());
    }

    private static Task Expect((int Code, string Text) response, params int[] codes)
    {
        if (!codes.Contains(response.Code))
            throw new FtpException(response.Code, $"FTP error {response.Code} {response.Text}".Trim());
        return Task.CompletedTask;
    }

    public async ValueTask DisposeAsync() => await Close();

    private async Task Close()
    {
        try
        {
            if (control.Connected && stream != null)
            {
                await stream.WriteAsync(Encoding.UTF8.GetBytes("QUIT\r\n"));
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(2));
                await reader.ReadLineAsync(cts.Token);
            }
        }
        catch
        {
            // closing anyway
        }

        reader?.Dispose();
        control.Dispose();
    }

    /**
     * Glob with * and ?, or regex when written between slashes ("/.../").
     * Case insensitive.
     */
    public static Regex PatternToRegex(string pattern)
    {
        pattern = pattern.Trim();

        if (pattern.Length >= 2 && pattern.StartsWith('/') && pattern.EndsWith('/'))
        {
            return new Regex(pattern[1..^1], RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TimeSpan.FromSeconds(1));
        }

        var regex = "^" + Regex.Escape(pattern).Replace(@"\*", ".*").Replace(@"\?", ".") + "$";
        return new Regex(regex, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TimeSpan.FromSeconds(1));
    }

    public static string FormatDate(DateTime? date) => date?.ToString("u", CultureInfo.InvariantCulture) ?? "";

    // "-rw-rw-rw- 1 3DS 3DS 2582396 Nov 30 2026 SYSAUTO - Gus - 2026-11-30_04-04-42.zip", files only
    [GeneratedRegex(@"^\s*-[rwxsStT-]{9}\S*\s+\d+\s+\S+\s+\S+\s+\d+\s+\w{3}\s+\d{1,2}\s+(?:\d{4}|\d{1,2}:\d{2})\s(?<name>.+)$")]
    private static partial Regex StatFileLineRegex();

    [GeneratedRegex(@"^\s*[-dl][rwxsStT-]{9}")]
    private static partial Regex StatEntryLineRegex();

    [GeneratedRegex(@"(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)")]
    private static partial Regex PasvRegex();
}
