
namespace IrisVault.Core;

public record MainUpdateBankActionInput(string bankId, string bankName, bool isDefault, int order, BankEntity.BankView view);

public class MainUpdateBankAction(
    IBankLoader bankLoader, IBoxLoader boxLoader
) : DataAction<MainUpdateBankActionInput>
{
    protected override async Task<DataActionPayload> Execute(MainUpdateBankActionInput input, DataUpdateFlags flags)
    {
        if (input.bankName.Length == 0)
        {
            throw new ArgumentException($"Bank name cannot be empty");
        }

        if (input.bankName.Length > 64)
        {
            throw new ArgumentException($"Bank name cannot be > 64 characters");
        }

        var bank = await bankLoader.GetEntityRequired(input.bankId);

        if (bank.IsExternal)
        {
            throw new ArgumentException($"Bank dedicated to external pkms cannot be edited");
        }

        if (bank.IsDefault && !input.isDefault)
        {
            throw new ArgumentException($"Bank is-default cannot be unset manually");
        }

        if (!bank.IsDefault && input.isDefault)
        {
            var otherDefaultBanks = (await bankLoader.GetAllEntities()).Values.ToList().FindAll(b => b.Id != input.bankId && b.IsDefault);

            foreach (var b in otherDefaultBanks)
            {
                b.IsDefault = false;
                await bankLoader.UpdateEntity(b);
            }

            bank.IsDefault = input.isDefault;
            await bankLoader.UpdateEntity(bank);
        }

        var relatedBoxesIds = (await boxLoader.GetEntitiesByBank(input.bankId)).Values
            .Select(box => box.IdInt).ToArray();

        // view check: only allow boxes attached to this bank
        BankEntity.BankView view = new(
            MainBoxIds: [.. input.view.MainBoxIds.ToList().FindAll(id => relatedBoxesIds.Contains(id))],
            Saves: input.view.Saves
        );

        bank.Name = input.bankName;
        bank.Order = input.order;
        bank.View = view;
        await bankLoader.UpdateEntity(bank);
        await bankLoader.NormalizeOrders();

        return new(
            type: DataActionType.MAIN_UPDATE_BANK,
            parameters: [input.bankName, input.isDefault, view]
        );
    }
}
