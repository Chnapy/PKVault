import { Group, type ComboboxItem } from '@mantine/core';
import React from "react";
import { GameVersion, type StaticItemsDataItems } from '../../../data/sdk/model';
import { ItemImg } from '../../../img/item-img';
import { useTranslate } from '../../../translate/i18n';
import { UISpriteSizeWrapper } from '../../sprite-img/ui-sprite-size-wrapper';
import { useDebouncedInput } from '../hooks/use-debounced-input';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';
import { AutocompleteFilterFn } from '../select/utils/autocomplete-filter-fn';

export type UIFilterItemsProps = UIAutocompleteProps & {
    staticItems: StaticItemsDataItems;
};

export const UIFilterItems: React.FC<UIFilterItemsProps> = ({ staticItems, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allItems = React.useMemo(() => Object.values(staticItems)
        .map(item => [ item.id, item.name ] as const)
        .filter((v) => !!v[ 1 ]),
        [ staticItems ]);

    const { value, onChange: onChangeDebounced } = useDebouncedInput({
        value: searchValue ?? '',
        onChange,
        delay: 500,
    });

    const data = value
        ? allItems.map(([ id, name ]): ComboboxItem => ({
            value: id,
            label: name,
        }))
        : undefined;

    const itemValue = value
        ? allItems.find(([ id, name ]) => value === name)?.[ 0 ]
        : undefined;

    return <UIAutocomplete
        label={<>{t('filters.item')} / {t('details.held-item')}</>}
        value={value}
        onChange={onChangeDebounced}
        data={data}
        filter={AutocompleteFilterFn.filterByLabel}
        leftSection={!!itemValue && <UISpriteSizeWrapper component='span' itemSize='1lh'>
            <ItemImg item={itemValue} version={GameVersion.Any} />
        </UISpriteSizeWrapper>}
        renderOption={opt => {
            const item = opt.option.value;
            const name = (opt.option as ComboboxItem).label;

            return <UISpriteSizeWrapper component={Group} itemSize='1lh' wrap='nowrap'>
                <ItemImg item={item} version={GameVersion.Any} />

                <span style={{ whiteSpace: 'nowrap' }}>
                    {name}
                </span>
            </UISpriteSizeWrapper>;
        }}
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
