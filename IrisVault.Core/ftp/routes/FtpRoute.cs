namespace IrisVault.Core.ftp.routes;

[Route("api/[controller]")]
public class FtpController(DataService dataService, FtpSyncService ftpSyncService)
{
    [HttpGet("status")]
    public List<FtpSyncStatusDTO> GetStatus()
    {
        return ftpSyncService.GetStatus();
    }

    /**
     * Downloads the due console saves (all of them when force) and reloads the saves when one changed.
     */
    [HttpPut("sync")]
    public async Task<DataDTO> Sync(bool force = false)
    {
        var flags = await ftpSyncService.SyncAndReload(force);

        return await dataService.CreateDataFromUpdateFlags(flags);
    }
}
