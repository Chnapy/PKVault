namespace PKVault.Core;

public record EditPkmVariantMetadataActionInput(string pkmVariantId, string? notes, List<string> tags);

public class EditPkmVariantMetadataAction(
    IPkmVariantLoader pkmVariantLoader
) : DataAction<EditPkmVariantMetadataActionInput>
{
    public const int MaxNotesLength = 1000;
    public const int MaxTagsCount = 20;
    public const int MaxTagLength = 32;

    protected override async Task<DataActionPayload> Execute(EditPkmVariantMetadataActionInput input, DataUpdateFlags flags)
    {
        var pkmVariantEntity = await pkmVariantLoader.GetEntityRequired(input.pkmVariantId);

        if (pkmVariantEntity.IsExternal)
        {
            throw new ArgumentException($"External PkmVariant metadata cannot be edited: {pkmVariantEntity.Id}");
        }

        var normalizedNotes = NormalizeNotes(input.notes);
        var normalizedTags = NormalizeTags(input.tags);

        var pkmVariantPKM = await pkmVariantLoader.GetPKM(pkmVariantEntity);

        var slotVariants = (await pkmVariantLoader.GetEntitiesByBox(pkmVariantEntity.BoxId, pkmVariantEntity.BoxSlot)).Values;

        foreach (var variant in slotVariants)
        {
            if (variant.IsExternal)
                continue;

            variant.Notes = normalizedNotes;
            variant.Tags = [.. normalizedTags];
            await pkmVariantLoader.UpdateEntity(variant);
        }

        return new(
            type: DataActionType.EDIT_PKM_METADATA,
            parameters: [pkmVariantPKM.Nickname, pkmVariantPKM.Context, pkmVariantPKM.Species]
        );
    }

    public static string? NormalizeNotes(string? notes)
    {
        if (string.IsNullOrWhiteSpace(notes))
            return null;

        var trimmed = notes.Trim();
        if (trimmed.Length > MaxNotesLength)
        {
            throw new ArgumentException($"Notes length must be <= {MaxNotesLength}");
        }

        return trimmed;
    }

    public static List<string> NormalizeTags(IEnumerable<string>? tags)
    {
        if (tags == null)
            return [];

        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var result = new List<string>();

        foreach (var raw in tags)
        {
            var trimmed = raw?.Trim();
            if (string.IsNullOrEmpty(trimmed))
                continue;

            if (trimmed.Length > MaxTagLength)
            {
                throw new ArgumentException($"Tag length must be <= {MaxTagLength}");
            }

            if (seen.Add(trimmed))
            {
                result.Add(trimmed);
            }
        }

        if (result.Count > MaxTagsCount)
        {
            throw new ArgumentException($"Tags count must be <= {MaxTagsCount}");
        }

        return result;
    }
}
