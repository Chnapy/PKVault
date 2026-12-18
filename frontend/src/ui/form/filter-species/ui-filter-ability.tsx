import { type ComboboxItem, type OptionsFilter } from '@mantine/core';
import React, { startTransition } from "react";
import { type StaticDataDTOAbilities } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';

export type UIFilterAbilitiesProps = UIAutocompleteProps & {
    staticAbilities: StaticDataDTOAbilities;
};

export const UIFilterAbilities: React.FC<UIFilterAbilitiesProps> = ({ staticAbilities, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allAbilities = React.useMemo(() => Object.values(staticAbilities)
        .map(ability => [ ability.id, ability.name ] as const)
        .filter((v) => !!v[ 1 ]),
        [ staticAbilities ]);

    const search: OptionsFilter = ({ search, options: _options, limit }) => {
        search = search.trim().toLowerCase();
        const options = _options as ComboboxItem[];

        return options.filter(({ label }) => label.toLowerCase().includes(search))
            .sort((v1, v2) => v1.label.toLowerCase().startsWith(search)
                ? v2.label.toLowerCase().startsWith(search)
                    ? 0
                    : -1
                : 1)
            .slice(0, limit);
    };

    const timeoutRef = React.useRef<NodeJS.Timeout>(null);

    const [ value, setValue ] = React.useState(searchValue);

    const data = value
        ? allAbilities.map(([ id, name ]): ComboboxItem => ({
            value: id.toString(),
            label: name,
        }))
        : undefined;

    return <UIAutocomplete
        label={t('dex.filters.ability')}
        value={value}
        onChange={(value) => {
            setValue(value);

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                startTransition(() => onChange?.(value));
            }, 500);
        }}
        data={data}
        filter={search}
        limit={6}
        selectFirstOptionOnChange
        clearable
        {...rest}
        comboboxProps={{
            position: 'right-start',
            ...rest.comboboxProps,
        }}
    />;
};
