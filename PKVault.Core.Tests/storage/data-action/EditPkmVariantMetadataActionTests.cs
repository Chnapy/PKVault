using PKVault.Core;

namespace PKVault.Core.Tests;

public class EditPkmVariantMetadataActionTests
{
    [Fact]
    public void NormalizeNotes_TrimsAndHandlesEmpty()
    {
        Assert.Equal("", EditPkmVariantMetadataAction.NormalizeNotes(""));
        Assert.Equal("", EditPkmVariantMetadataAction.NormalizeNotes("   "));
        Assert.Equal("Ribbon master", EditPkmVariantMetadataAction.NormalizeNotes("  Ribbon master  "));
    }

    [Fact]
    public void NormalizeNotes_RejectsTooLong()
    {
        var tooLong = new string('a', EditPkmVariantMetadataAction.MaxNotesLength + 1);
        Assert.Throws<ArgumentException>(() => EditPkmVariantMetadataAction.NormalizeNotes(tooLong));
    }

    [Fact]
    public void NormalizeTags_TrimsDeduplicatesAndIgnoresEmpty()
    {
        var tags = EditPkmVariantMetadataAction.NormalizeTags(["  Competitive ", "", "   ", "competitive", "Ribbon Master"]);
        Assert.Equal(["Competitive", "Ribbon Master"], tags);
    }

    [Fact]
    public void NormalizeTags_RejectsTooLongOrTooMany()
    {
        var tooLongTag = new string('x', EditPkmVariantMetadataAction.MaxTagLength + 1);
        Assert.Throws<ArgumentException>(() => EditPkmVariantMetadataAction.NormalizeTags([tooLongTag]));

        var tooMany = Enumerable.Range(0, EditPkmVariantMetadataAction.MaxTagsCount + 1).Select(i => $"tag-{i}");
        Assert.Throws<ArgumentException>(() => EditPkmVariantMetadataAction.NormalizeTags(tooMany));
    }
}
