import { type ComboboxItem } from '@mantine/core';
import React from "react";
import { type StaticDataDTONatures } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { useDebouncedInput } from '../hooks/use-debounced-input';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';
import { AutocompleteFilterFn } from '../select/utils/autocomplete-filter-fn';

export type UIFilterNaturesProps = UIAutocompleteProps & {
    staticNatures: StaticDataDTONatures;
};

export const UIFilterNatures: React.FC<UIFilterNaturesProps> = ({ staticNatures, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allNatures = React.useMemo(() => Object.values(staticNatures)
        .map(nature => [ nature.id, nature.name ] as const)
        .filter((v) => !!v[ 1 ]),
        [ staticNatures ]);

    const { value, onChange: onChangeDebounced } = useDebouncedInput({
        value: searchValue ?? '',
        onChange,
        delay: 500,
    });

    const data = value
        ? allNatures.map(([ id, name ]): ComboboxItem => ({
            value: id.toString(),
            label: name,
        }))
        : undefined;

    return <UIAutocomplete
        label={t('details.nature')}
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
