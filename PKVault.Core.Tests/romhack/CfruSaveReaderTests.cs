using System.Buffers.Binary;
using PKHeX.Core;
using PKVault.Core;

namespace PKVault.Core.Tests;

public class CfruSaveReaderTests
{
    private static byte[] CreateSyntheticGbaSave(uint signature, uint gameCode = 0, uint secKey = 0, uint secKeyCopy = 0, byte[]? firstBoxMon = null)
    {
        var data = new byte[CfruSaveDetector.SaveSizeStandard];

        // Write 14 sectors in bank 0 (saveIndex = 2) and bank 1 (saveIndex = 1)
        for (int s = 0; s < CfruSaveDetector.SectorCount; s++)
        {
            int off = s * CfruSaveDetector.SectorSize;
            BinaryPrimitives.WriteUInt16LittleEndian(data.AsSpan(off + CfruSaveDetector.SectionIdOffset, 2), (ushort)s);
            BinaryPrimitives.WriteUInt32LittleEndian(data.AsSpan(off + CfruSaveDetector.SignatureOffset, 4), signature);
            BinaryPrimitives.WriteUInt32LittleEndian(data.AsSpan(off + CfruSaveDetector.SaveIndexOffset, 4), 2);
        }

        // Section 0 trainer metadata
        StringConverter3.SetString(data.AsSpan(0, 7), "Ash", 7, false, StringConverterOption.ClearFF);
        data[0x08] = 0; // Male
        BinaryPrimitives.WriteUInt16LittleEndian(data.AsSpan(0x0A, 2), 12345); // TID
        BinaryPrimitives.WriteUInt16LittleEndian(data.AsSpan(0x0C, 2), 54321); // SID
        BinaryPrimitives.WriteUInt32LittleEndian(data.AsSpan(CfruSaveDetector.FrlgGameCodeOffset, 4), gameCode);
        BinaryPrimitives.WriteUInt32LittleEndian(data.AsSpan(CfruSaveDetector.FrlgSecurityOffset, 4), secKey);
        BinaryPrimitives.WriteUInt32LittleEndian(data.AsSpan(CfruSaveDetector.FrlgSecurityCopyOffset, 4), secKeyCopy);

        if (firstBoxMon != null)
        {
            // Sector 5 starts PC data; slot 0 is at offset +4
            int pcSlot0 = 5 * CfruSaveDetector.SectorSize + CfruSaveReader.PcHeaderOffset;
            Buffer.BlockCopy(firstBoxMon, 0, data, pcSlot0, firstBoxMon.Length);
        }

        return data;
    }

    private static byte[] CreateSyntheticCfruMon(ushort internalSpecies, ushort move1, bool hiddenAbility)
    {
        var raw = new byte[CfruSaveReader.CfruPkmSize];
        BinaryPrimitives.WriteUInt32LittleEndian(raw.AsSpan(0x00, 4), 0x12345678); // PID
        BinaryPrimitives.WriteUInt16LittleEndian(raw.AsSpan(0x04, 2), 12345); // TID
        BinaryPrimitives.WriteUInt16LittleEndian(raw.AsSpan(0x06, 2), 54321); // SID
        StringConverter3.SetString(raw.AsSpan(0x08, 10), "Sparky", 10, false, StringConverterOption.ClearFF);
        raw[0x12] = (byte)LanguageID.English;
        StringConverter3.SetString(raw.AsSpan(0x14, 7), "Ash", 7, false, StringConverterOption.ClearFF);
        BinaryPrimitives.WriteUInt16LittleEndian(raw.AsSpan(0x1C, 2), internalSpecies);
        BinaryPrimitives.WriteUInt32LittleEndian(raw.AsSpan(0x20, 4), 125000); // EXP
        raw[0x25] = 70; // Friendship
        raw[0x26] = 3; // Poke Ball

        // Move 1 (10 bits at 0x27)
        BinaryPrimitives.WriteUInt16LittleEndian(raw.AsSpan(0x27, 2), (ushort)(move1 & 0x3FF));

        // EVs
        raw[0x2C] = 4;   // HP
        raw[0x2F] = 252; // Spe
        raw[0x30] = 252; // SpA

        // IVs (31 across all 6 stats) + Hidden Ability bit 31
        uint ivWord = 31u | (31u << 5) | (31u << 10) | (31u << 15) | (31u << 20) | (31u << 25);
        if (hiddenAbility)
            ivWord |= 1u << 31;
        BinaryPrimitives.WriteUInt32LittleEndian(raw.AsSpan(0x36, 4), ivWord);

        return raw;
    }

    [Fact]
    public void Detect_IdentifiesUnboundAndRadicalRedAndIgnoresVanillaFireRed()
    {
        var unbound = CreateSyntheticGbaSave(signature: 0x01122000);
        Assert.Equal(CfruHackKind.Unbound, CfruSaveDetector.Detect(unbound));

        var radicalRed = CreateSyntheticGbaSave(signature: CfruSaveDetector.Gen3VanillaSignature, gameCode: 1, secKey: 0, secKeyCopy: 0);
        Assert.Equal(CfruHackKind.RadicalRed, CfruSaveDetector.Detect(radicalRed));

        var vanillaFr = CreateSyntheticGbaSave(signature: CfruSaveDetector.Gen3VanillaSignature, gameCode: 1, secKey: 0xAABBCCDD, secKeyCopy: 0xAABBCCDD);
        Assert.Equal(CfruHackKind.None, CfruSaveDetector.Detect(vanillaFr));
    }

    [Fact]
    public void TryCreateReadOnlySaveFile_DecodesCfruPokemonIntoNonExportableSave()
    {
        var monBytes = CreateSyntheticCfruMon(internalSpecies: 25, move1: 85, hiddenAbility: true); // Pikachu + Thunderbolt + HA
        var saveBytes = CreateSyntheticGbaSave(signature: 0x01122000, firstBoxMon: monBytes);

        var sav = CfruSaveReader.TryCreateReadOnlySaveFile(saveBytes, "unbound.sav");
        Assert.NotNull(sav);
        Assert.False(sav.State.Exportable);
        Assert.Equal("Ash", sav.OT);
        Assert.Equal((ushort)12345, sav.TID16);

        var slot0 = sav.GetBoxSlotAtIndex(0, 0);
        Assert.Equal((ushort)25, slot0.Species);
        Assert.Equal("Sparky", slot0.Nickname);
        Assert.Equal((ushort)85, slot0.Move1);
        Assert.Equal(31, slot0.IV_SPE);
        Assert.Equal(252, slot0.EV_SPA);
        Assert.Equal(4, slot0.AbilityNumber); // Hidden Ability
    }
}
