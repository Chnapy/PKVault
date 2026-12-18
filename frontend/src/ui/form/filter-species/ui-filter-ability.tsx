import { type ComboboxItem } from '@mantine/core';
import React from "react";
import { type StaticDataDTOAbilities } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { useDebouncedInput } from '../hooks/use-debounced-input';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';
import { AutocompleteFilterFn } from '../select/utils/autocomplete-filter-fn';

export type UIFilterAbilitiesProps = UIAutocompleteProps & {
    staticAbilities: StaticDataDTOAbilities;
};

export const UIFilterAbilities: React.FC<UIFilterAbilitiesProps> = ({ staticAbilities, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allAbilities = React.useMemo(() => Object.values(staticAbilities)
        .map(ability => [ ability.id, ability.name ] as const)
        .filter((v) => !!v[ 1 ]),
        [ staticAbilities ]);

    const { value, onChange: onChangeDebounced } = useDebouncedInput({
        value: searchValue ?? '',
        onChange,
        delay: 500,
    });

    const data = value
        ? allAbilities.map(([ id, name ]): ComboboxItem => ({
            value: id.toString(),
            label: name,
        }))
        : undefined;

    return <UIAutocomplete
        label={t('details.ability')}
        value={value}
        onChange={onChangeDebounced}
        data={data}
        filter={AutocompleteFilterFn.filterByLabel}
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
