import { Group, type ComboboxItem, type OptionsFilter } from '@mantine/core';
import React, { startTransition } from "react";
import { GameVersion, type StaticItemsDataItems } from '../../../data/sdk/model';
import { ItemImg } from '../../../img/item-img';
import { useTranslate } from '../../../translate/i18n';
import { UISpriteSizeWrapper } from '../../sprite-img/ui-sprite-size-wrapper';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';

export type UIFilterItemsProps = UIAutocompleteProps & {
    staticItems: StaticItemsDataItems;
};

export const UIFilterItems: React.FC<UIFilterItemsProps> = ({ staticItems, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allItems = React.useMemo(() => Object.values(staticItems)
        .map(item => [ item.id, item.name ] as const)
        .filter((v) => !!v[ 1 ]),
        [ staticItems ]);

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
