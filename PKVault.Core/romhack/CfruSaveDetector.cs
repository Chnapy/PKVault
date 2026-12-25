using System.Buffers.Binary;

namespace PKVault.Core;

public enum CfruHackKind
{
    None = 0,
    Unbound = 1,
    RadicalRed = 2,
}

/// <summary>
/// Detects GBA CFRU-based ROM hack saves (Pokémon Unbound, Pokémon Radical Red).
/// Detection signatures adapted from OpenHome (GPL-3.0) and Unbound Cloud.
/// </summary>
public static class CfruSaveDetector
{
    public const int SaveSizeStandard = 0x20000;
    public const int SaveSizeRtc = 0x20010;
    public const int SectorSize = 0x1000;
    public const int SectorCount = 14;
    public const int SaveBankSize = SectorSize * SectorCount; // 0xE000

    public const int SectionIdOffset = 0x0FF4;
    public const int ChecksumOffset = 0x0FF6;
    public const int SignatureOffset = 0x0FF8;
    public const int SaveIndexOffset = 0x0FFC;

    public const uint Gen3VanillaSignature = 0x08012025;
    public const int FrlgGameCodeOffset = 0x00AC;
    public const int FrlgSecurityOffset = 0x0AF8;
    public const int FrlgSecurityCopyOffset = 0x0F20;

    public static bool IsSupportedSize(int length) =>
        length == SaveSizeStandard || length == SaveSizeRtc;

    public static int FindSectionZeroOffset(ReadOnlySpan<byte> saveBank)
    {
        for (int i = 0; i < SectorCount; i++)
        {
            int start = i * SectorSize;
            if (start + SectorSize > saveBank.Length)
                break;

            ushort sectionId = BinaryPrimitives.ReadUInt16LittleEndian(saveBank.Slice(start + SectionIdOffset, 2));
            if (sectionId == 0)
                return start;
        }

        return 0;
    }

    public static CfruHackKind Detect(ReadOnlySpan<byte> data)
    {
        if (!IsSupportedSize(data.Length))
            return CfruHackKind.None;

        var bank0 = data.Slice(0, SaveBankSize);
        int sec0Offset = FindSectionZeroOffset(bank0);
        var sec0 = bank0.Slice(sec0Offset, SectorSize);

        uint signature = BinaryPrimitives.ReadUInt32LittleEndian(sec0.Slice(SignatureOffset, 4));

        // Pokémon Unbound signatures (Unbound Cloud / OpenHome)
        if (signature is 0x01122000 or 0x01121999 or 0x01121998)
            return CfruHackKind.Unbound;

        // Pokémon Radical Red signature (FireRed gameCode=1, vanilla signature, zeroed or mismatched security key)
        if (signature == Gen3VanillaSignature)
        {
            uint gameCode = BinaryPrimitives.ReadUInt32LittleEndian(sec0.Slice(FrlgGameCodeOffset, 4));
            if (gameCode == 1)
            {
                uint securityKey = BinaryPrimitives.ReadUInt32LittleEndian(sec0.Slice(FrlgSecurityOffset, 4));
                uint securityKeyCopy = BinaryPrimitives.ReadUInt32LittleEndian(sec0.Slice(FrlgSecurityCopyOffset, 4));
                if (securityKey == 0 || securityKey != securityKeyCopy)
                    return CfruHackKind.RadicalRed;
            }
        }

        return CfruHackKind.None;
    }
}
