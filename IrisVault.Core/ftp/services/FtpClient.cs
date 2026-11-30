using System.Globalization;
using System.Net;
using System.Text.RegularExpressions;

namespace IrisVault.Core;

/**
 * Minimal FTP client (list, date, download, upload), passive mode.
 * FtpWebRequest is marked obsolete but still shipped and needs no extra dependency (the desktop build is trimmed).
 */
#pragma warning disable SYSLIB0014
public class FtpClient(FtpConsoleDTO console)
{
    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(15);

    private Uri GetUri(string remoteDirectory, string? fileName = null)
    {
        // keep the slashes of the directory, escape each segment (spaces, #, %...)
        var segments = remoteDirectory.Replace('\\', '/')
            .Split('/', StringSplitOptions.RemoveEmptyEntries)
            .Select(Uri.EscapeDataString);

        var path = "/" + string.Join('/', segments);
        if (!path.EndsWith('/'))
            path += "/";

        if (fileName != null)
            path += Uri.EscapeDataString(fileName);

        var port = console.Port > 0 ? console.Port : 21;

        return new Uri($"ftp://{console.Host.Trim()}:{port}{path}");
    }

    private FtpWebRequest CreateRequest(Uri uri, string method)
    {
        var request = (FtpWebRequest)WebRequest.Create(uri);
        request.Method = method;
        request.UsePassive = true;
        request.UseBinary = true;
        request.KeepAlive = false;
        request.Timeout = (int)Timeout.TotalMilliseconds;
        request.ReadWriteTimeout = (int)Timeout.TotalMilliseconds;
        request.Credentials = string.IsNullOrEmpty(console.User)
            ? new NetworkCredential("anonymous", "")
            : new NetworkCredential(console.User, console.Password);
        return request;
    }

    public async Task<List<string>> ListFileNames(string remoteDirectory)
    {
        var request = CreateRequest(GetUri(remoteDirectory), WebRequestMethods.Ftp.ListDirectory);

        using var response = (FtpWebResponse)await request.GetResponseAsync();
        using var reader = new StreamReader(response.GetResponseStream());
        var content = await reader.ReadToEndAsync();

        return [.. content
            .Split(['\r', '\n'], StringSplitOptions.RemoveEmptyEntries)
            // some servers answer with full paths
            .Select(line => line.Replace('\\', '/').Split('/').Last().Trim())
            .Where(name => name.Length > 0 && name != "." && name != "..")];
    }

    public async Task<DateTime?> GetModifiedDate(string remoteDirectory, string fileName)
    {
        try
        {
            var request = CreateRequest(GetUri(remoteDirectory, fileName), WebRequestMethods.Ftp.GetDateTimestamp);
            using var response = (FtpWebResponse)await request.GetResponseAsync();
            return response.LastModified == DateTime.MinValue ? null : response.LastModified;
        }
        catch (WebException)
        {
            // MDTM not supported by every server
            return null;
        }
    }

    public async Task<byte[]> Download(string remoteDirectory, string fileName)
    {
        var request = CreateRequest(GetUri(remoteDirectory, fileName), WebRequestMethods.Ftp.DownloadFile);

        using var response = (FtpWebResponse)await request.GetResponseAsync();
        using var stream = response.GetResponseStream();
        using var memory = new MemoryStream();
        await stream.CopyToAsync(memory);
        return memory.ToArray();
    }

    public async Task Upload(string remoteDirectory, string fileName, byte[] data)
    {
        var request = CreateRequest(GetUri(remoteDirectory, fileName), WebRequestMethods.Ftp.UploadFile);
        request.ContentLength = data.Length;

        using (var stream = await request.GetRequestStreamAsync())
        {
            await stream.WriteAsync(data);
        }

        using var response = (FtpWebResponse)await request.GetResponseAsync();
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
}
#pragma warning restore SYSLIB0014
