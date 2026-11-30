using Microsoft.Extensions.DependencyInjection;
using IrisVault.Core;
using Serilog;

FileIOService.IsScriptsContext = true;
SettingsDTO.IsScriptsContext = true;

// Scripts\
Directory.SetCurrentDirectory(Path.Combine(
    // Scripts\bin\Debug\net10.0\
    AppDomain.CurrentDomain.BaseDirectory,
    "../../.."
));

IrisVault.Core.Program.Initialize();

var services = new ServiceCollection();
IrisVault.Core.Program.ConfigureServices(services);
services.AddSingleton<PokeApiService>();
services.AddSingleton<GenStaticDataService>();

var sp = services.BuildServiceProvider();

if (args.Contains("update-pkhex"))
{
    Log.Information("-- Update PKHeX --");

    await UpdatePKHeX.Update();
}

else if (args.Contains("gen-migration"))
{
    Log.Information("-- Generate migration --");

    var filename = args[args.IndexOf("gen-migration") + 1];

    await GenerateMigration.GenerateTrimmedCompatibleMigration(filename);
}

else if (args.Contains("gen-static-data"))
{
    Log.Information("-- Static-data generation --");

    var genStaticDataService = sp.GetRequiredService<GenStaticDataService>();
    await genStaticDataService.GenerateFiles();
}

else if (args.Contains("gen-convert"))
{
    Log.Information("-- Convert view generation --");

    await GenerateConvertView.Generate(sp);
}

else
{
    throw new ArgumentException($"No command in args: {string.Join(' ', args)}");
}

IrisVault.Core.Program.Dispose();
