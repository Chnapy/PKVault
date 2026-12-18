import type { ComboboxItem, OptionsFilter } from '@mantine/core';

const filterByLabel: OptionsFilter = (({ search, options: _options, limit }) => {
    search = search.trim().toLowerCase();
    const options = _options as ComboboxItem[];

    return options.filter(({ label }) => label.toLowerCase().includes(search))
        .sort((v1, v2) => v1.label.toLowerCase().startsWith(search)
            ? v2.label.toLowerCase().startsWith(search)
                ? 0
                : -1
            : 1)
        .slice(0, limit);
});

const filterByIdOrLabel: OptionsFilter = ((input) => {
    const { options: _options, limit } = input;

    const search = input.search.trim().toLowerCase();
    const options = _options as ComboboxItem[];

    const id = +search;

    if (!Number.isNaN(id))
        return options.filter(({ value }) => value.includes(search))
            .sort((v1, v2) => v1.value.startsWith(search)
                ? v2.value.startsWith(search)
                    ? 0
                    : -1
                : 1)
            .slice(0, limit);

    return filterByLabel(input);
});

export const AutocompleteFilterFn = {
    filterByLabel,
    filterByIdOrLabel,
};
