using System.Buffers.Binary;
using PKHeX.Core;

namespace PKVault.Core;

/// <summary>
/// Read-only parser for GBA CFRU ROM hack saves (Pokémon Unbound, Pokémon Radical Red).
/// Decodes the 58-byte compressed CFRU PC Pokémon format (Complete-Fire-Red-Upgrade / OpenHome, GPL-3.0)
/// into an in-memory PKHeX SaveFile container so PKVault can browse boxes and import Pokémon safely.
/// </summary>
public static class CfruSaveReader
{
    public const int CfruPkmSize = 58;
    public const int BoxCount = 18;
    public const int BoxSlotCount = 30;
    public const int SectorDataSize = 0x0FF0; // 4080 bytes
    public const int PcHeaderOffset = 4;

    private static readonly byte[] CfruBallMap =
    [
        (byte)Ball.Master, (byte)Ball.Ultra, (byte)Ball.Great, (byte)Ball.Poke,
        (byte)Ball.Safari, (byte)Ball.Net, (byte)Ball.Dive, (byte)Ball.Nest,
        (byte)Ball.Repeat, (byte)Ball.Timer, (byte)Ball.Luxury, (byte)Ball.Premier,
        (byte)Ball.Dusk, (byte)Ball.Heal, (byte)Ball.Quick, (byte)Ball.Cherish,
        (byte)Ball.Poke, (byte)Ball.Fast, (byte)Ball.Level, (byte)Ball.Lure,
        (byte)Ball.Heavy, (byte)Ball.Love, (byte)Ball.Friend, (byte)Ball.Moon,
        (byte)Ball.LAPoke, (byte)Ball.Beast, (byte)Ball.Dream,
    ];

    public record CfruParsedSave(
        CfruHackKind HackKind,
        string TrainerName,
        ushort Tid16,
        ushort Sid16,
        byte Gender,
        IReadOnlyList<(int Box, int Slot, PK9 Pokemon)> BoxPokemon
    );

    public static CfruParsedSave? TryParse(ReadOnlySpan<byte> data)
    {
        var kind = CfruSaveDetector.Detect(data);
        if (kind == CfruHackKind.None)
            return null;

        var bank0 = data.Slice(0, CfruSaveDetector.SaveBankSize);
        var bank1 = data.Slice(CfruSaveDetector.SaveBankSize, CfruSaveDetector.SaveBankSize);

        uint idx0 = BinaryPrimitives.ReadUInt32LittleEndian(bank0.Slice(CfruSaveDetector.SaveIndexOffset, 4));
        uint idx1 = BinaryPrimitives.ReadUInt32LittleEndian(bank1.Slice(CfruSaveDetector.SaveIndexOffset, 4));
        var primary = idx0 >= idx1 ? bank0 : bank1;

        var sectors = new byte[CfruSaveDetector.SectorCount][];
        for (int i = 0; i < CfruSaveDetector.SectorCount; i++)
        {
            var rawSector = primary.Slice(i * CfruSaveDetector.SectorSize, CfruSaveDetector.SectorSize);
            ushort sectionId = BinaryPrimitives.ReadUInt16LittleEndian(rawSector.Slice(CfruSaveDetector.SectionIdOffset, 2));
            if (sectionId < CfruSaveDetector.SectorCount)
            {
                sectors[sectionId] = rawSector.Slice(0, SectorDataSize).ToArray();
            }
        }

        if (sectors[0] == null)
            return null;

        var sec0 = sectors[0].AsSpan();
        string trainerName = StringConverter3.GetString(sec0.Slice(0, 7), false).Trim();
        if (string.IsNullOrEmpty(trainerName))
            trainerName = kind == CfruHackKind.Unbound ? "Unbound" : "RadicalRed";

        byte gender = (byte)(sec0[0x08] != 0 ? 1 : 0);
        ushort tid16 = BinaryPrimitives.ReadUInt16LittleEndian(sec0.Slice(0x0A, 2));
        ushort sid16 = BinaryPrimitives.ReadUInt16LittleEndian(sec0.Slice(0x0C, 2));

        // Concatenate PC box sectors (5..12) into a contiguous buffer
        int totalPcBytes = PcHeaderOffset + BoxCount * BoxSlotCount * CfruPkmSize;
        byte[] pcBuffer = new byte[totalPcBytes];
        int written = 0;
        for (int secId = 5; secId < CfruSaveDetector.SectorCount && written < totalPcBytes; secId++)
        {
            if (sectors[secId] == null)
                break;

            int toCopy = Math.Min(SectorDataSize, totalPcBytes - written);
            Buffer.BlockCopy(sectors[secId], 0, pcBuffer, written, toCopy);
            written += toCopy;
        }

        var boxPokemon = new List<(int Box, int Slot, PK9 Pokemon)>();
        int totalSlots = BoxCount * BoxSlotCount;
        for (int i = 0; i < totalSlots; i++)
        {
            int offset = PcHeaderOffset + i * CfruPkmSize;
            if (offset + CfruPkmSize > written)
                break;

            var slotSpan = pcBuffer.AsSpan(offset, CfruPkmSize);
            var pk = TryDecodeCfruPokemon(slotSpan);
            if (pk != null)
            {
                boxPokemon.Add((i / BoxSlotCount, i % BoxSlotCount, pk));
            }
        }

        return new CfruParsedSave(kind, trainerName, tid16, sid16, gender, boxPokemon);
    }

    /// <summary>
    /// Wraps a parsed CFRU save into an in-memory read-only SAV9SV container so PKVault can
    /// render all Gen 1-9 species in boxes and Pokédex without risking writes to the ROM hack file.
    /// </summary>
    public static SaveFile? TryCreateReadOnlySaveFile(ReadOnlySpan<byte> data, string path)
    {
        var parsed = TryParse(data);
        if (parsed == null)
            return null;

        var sav = new SAV9SV
        {
            OT = parsed.TrainerName,
            TID16 = parsed.Tid16,
            SID16 = parsed.Sid16,
            Gender = parsed.Gender,
            Language = (int)LanguageID.English,
        };

        for (int b = 0; b < BoxCount; b++)
        {
            sav.SetBoxName(b, $"{(parsed.HackKind == CfruHackKind.Unbound ? "UB" : "RR")} Box {b + 1}");
        }

        foreach (var (box, slot, pk) in parsed.BoxPokemon)
        {
            if (box < sav.BoxCount && slot < sav.BoxSlotCount)
            {
                sav.SetBoxSlotAtIndex(pk, box, slot);
            }
        }

        // Blank SAV9SV has State.Exportable = false by default, so PKVault never writes back to the ROM hack .sav
        sav.Metadata.SetExtraInfo(path);
        return sav;
    }

    public static PK9? TryDecodeCfruPokemon(ReadOnlySpan<byte> raw)
    {
        if (raw.Length < CfruPkmSize)
            return null;

        uint pid = BinaryPrimitives.ReadUInt32LittleEndian(raw.Slice(0x00, 4));
        ushort internalSpecies = BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x1C, 2));
        if (pid == 0 && internalSpecies == 0)
            return null;

        ushort nationalSpecies = MapCfruSpeciesToNational(internalSpecies);
        if (nationalSpecies == 0 || nationalSpecies > (ushort)Species.MAX_COUNT - 1)
            return null;

        ushort tid16 = BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x04, 2));
        ushort sid16 = BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x06, 2));
        string nickname = StringConverter3.GetString(raw.Slice(0x08, 10), false).Trim();
        byte language = raw[0x12];
        string otName = StringConverter3.GetString(raw.Slice(0x14, 7), false).Trim();
        uint exp = BinaryPrimitives.ReadUInt32LittleEndian(raw.Slice(0x20, 4));
        byte ppUps = raw[0x24];
        byte friendship = raw[0x25];
        byte ballIndex = raw[0x26];

        // 4 x 10-bit packed moves across bytes 0x27..0x2B
        ushort m1 = (ushort)(BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x27, 2)) & 0x3FF);
        ushort m2 = (ushort)((BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x28, 2)) >> 2) & 0x3FF);
        ushort m3 = (ushort)((BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x29, 2)) >> 4) & 0x3FF);
        ushort m4 = (ushort)((BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x2A, 2)) >> 6) & 0x3FF);

        // EVs at 0x2C..0x31 (HP, Atk, Def, Spe, SpA, SpD)
        byte evHp = raw[0x2C];
        byte evAtk = raw[0x2D];
        byte evDef = raw[0x2E];
        byte evSpe = raw[0x2F];
        byte evSpa = raw[0x30];
        byte evSpd = raw[0x31];

        byte pokerus = raw[0x32];
        byte metLoc = raw[0x33];
        ushort originInfo = BinaryPrimitives.ReadUInt16LittleEndian(raw.Slice(0x34, 2));
        byte metLevel = (byte)(originInfo & 0x7F);
        byte otGender = (byte)((originInfo >> 15) & 1);

        // 30-bit IVs + Egg (bit 30) + Hidden Ability (bit 31) at 0x36..0x39
        uint ivWord = BinaryPrimitives.ReadUInt32LittleEndian(raw.Slice(0x36, 4));
        int ivHp = (int)(ivWord & 0x1F);
        int ivAtk = (int)((ivWord >> 5) & 0x1F);
        int ivDef = (int)((ivWord >> 10) & 0x1F);
        int ivSpe = (int)((ivWord >> 15) & 0x1F);
        int ivSpa = (int)((ivWord >> 20) & 0x1F);
        int ivSpd = (int)((ivWord >> 25) & 0x1F);
        bool isEgg = ((ivWord >> 30) & 1) != 0;
        bool isHiddenAbility = ((ivWord >> 31) & 1) != 0;

        var pk = new PK9
        {
            PID = pid,
            EncryptionConstant = pid,
            Species = nationalSpecies,
            TID16 = tid16,
            SID16 = sid16,
            Language = language is >= 1 and <= 9 ? language : (int)LanguageID.English,
            OriginalTrainerName = string.IsNullOrEmpty(otName) ? "CFRU" : otName,
            OriginalTrainerGender = otGender,
            EXP = exp,
            OriginalTrainerFriendship = friendship,
            Ball = ballIndex < CfruBallMap.Length ? CfruBallMap[ballIndex] : (byte)Ball.Poke,
            EV_HP = evHp,
            EV_ATK = evAtk,
            EV_DEF = evDef,
            EV_SPE = evSpe,
            EV_SPA = evSpa,
            EV_SPD = evSpd,
            IV_HP = ivHp,
            IV_ATK = ivAtk,
            IV_DEF = ivDef,
            IV_SPE = ivSpe,
            IV_SPA = ivSpa,
            IV_SPD = ivSpd,
            IsEgg = isEgg,
            PokerusState = pokerus,
            MetLocation = metLoc,
            MetLevel = metLevel,
            Version = GameVersion.FR,
            Nature = (Nature)(pid % 25),
            Move1 = m1 < (ushort)Move.MAX_COUNT ? m1 : (ushort)0,
            Move2 = m2 < (ushort)Move.MAX_COUNT ? m2 : (ushort)0,
            Move3 = m3 < (ushort)Move.MAX_COUNT ? m3 : (ushort)0,
            Move4 = m4 < (ushort)Move.MAX_COUNT ? m4 : (ushort)0,
            Move1_PPUps = (ppUps >> 0) & 3,
            Move2_PPUps = (ppUps >> 2) & 3,
            Move3_PPUps = (ppUps >> 4) & 3,
            Move4_PPUps = (ppUps >> 6) & 3,
        };

        if (!string.IsNullOrEmpty(nickname))
        {
            pk.Nickname = nickname;
            pk.IsNicknamed = true;
        }
        else
        {
            pk.ClearNickname();
        }

        pk.RefreshAbility(isHiddenAbility ? 2 : (int)(pid & 1));
        pk.Gender = pk.GetSaneGender();
        pk.HealPP();
        pk.ResetPartyStats();
        pk.RefreshChecksum();

        return pk;
    }

    /// <summary>
    /// Maps standard Gen 3 / CFRU base species indices to National Dex numbers.
    /// Gen 1-2 (1..251) are 1:1; Gen 3 Hoenn occupies 277..411 -> 252..386;
    /// Gen 4+ starts at 440 in CFRU (440..905 -> 387..852).
    /// </summary>
    public static ushort MapCfruSpeciesToNational(ushort internalSpecies)
    {
        if (internalSpecies == 0)
            return 0;
        if (internalSpecies <= 251)
            return internalSpecies;
        if (internalSpecies is >= 277 and <= 411)
            return (ushort)(internalSpecies - 25);
        if (internalSpecies is >= 440 and <= 1078)
            return (ushort)(internalSpecies - 53);
        return 0;
    }
}
