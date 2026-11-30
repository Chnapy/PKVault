using PKHeX.Core;
using Serilog;

namespace IrisVault.Core;

public class MainCreatePkmVariantActionInput(string pkmVariantId, EntityContext context)
{
    public string PkmVariantId => pkmVariantId;
    public EntityContext Context => context;

    // required to keep same generated PKM between memory => file loaders
    // because PID, stats etc are randomly generated
    public ImmutablePKM? CreatedPKM = null;
    // same as CreatedPKM for GUID
    public string? CreatedID = null;
}

public class MainCreatePkmVariantAction(
    IPkmConvertService pkmConvertService,
    IPkmVariantLoader pkmVariantLoader, IBoxLoader boxLoader
) : DataAction<MainCreatePkmVariantActionInput>
{
    protected override async Task<DataActionPayload> Execute(MainCreatePkmVariantActionInput input, DataUpdateFlags flags)
    {
        Log.Information($"Create PKM version, pkmVariantId={input.PkmVariantId}, context={input.Context}");

        var pkmVariantOrigin = await pkmVariantLoader.GetEntity(input.PkmVariantId);
        if (pkmVariantOrigin == default)
        {
            throw new ArgumentException($"Pkm-version original not found, pkmVariant.id={input.PkmVariantId} context={input.Context}");
        }

        var dto = await pkmVariantLoader.CreateDTO(pkmVariantOrigin);

        if (!dto.CanCreateVariant)
        {
            throw new ArgumentException($"PkmVersion cannot create new variant: pkmVariant.id={input.PkmVariantId} context={input.Context}");
        }

        var pkmVariants = (await pkmVariantLoader.GetEntitiesByBox(pkmVariantOrigin.BoxId, pkmVariantOrigin.BoxSlot)).Values.ToList();

        var pkmVariantEntity = pkmVariants.Find(pkmVariant => pkmVariant.Context == input.Context);
        if (pkmVariantEntity != default)
        {
            throw new ArgumentException($"Pkm-version already exists, pkmVariant.id={pkmVariantEntity.Id} context={input.Context}");
        }

        var pkmOrigin = await pkmVariantLoader.GetPKM(pkmVariantOrigin);

        var pkmConverted = input.CreatedPKM ?? pkmConvertService.ConvertTo(pkmOrigin, input.Context);
        input.CreatedPKM = pkmConverted;

        var box = await boxLoader.GetDto(pkmVariantOrigin.BoxId);
        ArgumentNullException.ThrowIfNull(box);

        var variant = await pkmVariantLoader.AddEntity(new(
            Id: input.CreatedID,
            Box: box,
            BoxSlot: pkmVariantOrigin.BoxSlot,
            IsMain: false,
            IsExternal: false,
            AttachedSaveId: null,
            AttachedSavePkmIdBase: null,
            Context: input.Context,
            Generation: input.Context.Generation,
            Pkm: pkmConverted
        ));
        input.CreatedID = variant.Id;

        return new(
            type: DataActionType.MAIN_CREATE_PKM_VERSION,
            parameters: [pkmOrigin.Nickname, input.Context, pkmOrigin.Species]
        );
    }
}
