import { Group, type ComboboxItem, type ComboboxItemGroup, type OptionsFilter } from '@mantine/core';
import React, { startTransition } from "react";
import { GameVersion, type StaticDataDTOVersions } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { UIGameImg } from '../../sprite-img/ui-game-img';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';

export type UIFilterOriginGameProps = UIAutocompleteProps & {
    staticVersions: StaticDataDTOVersions;
};

export const UIFilterOriginGame: React.FC<UIFilterOriginGameProps> = ({ staticVersions, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allVersions = React.useMemo(() => Object.values(staticVersions)
        .filter(version => version.isGameVersion && version.name)
        .map(version => [ version.id, version.name ] as const),
        [ staticVersions ]);

    const search: OptionsFilter = ({ search, options: _options, limit }) => {
        search = search.trim().toLowerCase();
        const options = _options as ComboboxItemGroup<ComboboxItem>[];

        const versionId = +search;

        if (!Number.isNaN(versionId))
            return options.map(option => ({
                ...option,
                items: option.items.filter(({ value }) => value.includes(search))
                    .sort((v1, v2) => v1.value.startsWith(search)
                        ? v2.value.startsWith(search)
                            ? 0
                            : -1
                        : 1)
                    .slice(0, limit),
            }));

        return options.map(option => ({
            ...option,
            items: option.items.filter(({ label }) => label.toLowerCase().includes(search))
                .sort((v1, v2) => v1.label.toLowerCase().startsWith(search)
                    ? v2.label.toLowerCase().startsWith(search)
                        ? 0
                        : -1
                    : 1)
                .slice(0, limit),
        }));
    };

    const timeoutRef = React.useRef<NodeJS.Timeout>(null);

    const [ value, setValue ] = React.useState(searchValue);

    const data = [ ...new Set(allVersions.map(([ version ]) => staticVersions[ version ]!.generation)) ]
        .sort().map((generation): ComboboxItemGroup<ComboboxItem> => ({
            group: `G${generation}`,
            items: allVersions.filter(([ version ]) => staticVersions[ version ]!.generation === generation).map(([ version, name ]) => ({
                value: version.toString(),
                label: name,
            }))
        }));

    return <UIAutocomplete
        label={t('dex.filters.origin-game')}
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
        renderOption={opt => {
            const version = +opt.option.value as GameVersion;
            const name = (opt.option as ComboboxItem).label;

            return <Group wrap='nowrap'>
                <UIGameImg version={version} name={name} size='1lh' />

                <span style={{ whiteSpace: 'nowrap' }}>
                    {name}
                </span>
            </Group>;
        }}
        limit={Infinity}
        selectFirstOptionOnChange
        clearable
        {...rest}
        comboboxProps={{
            position: 'right-start',
            ...rest.comboboxProps,
        }}
    />;
};
