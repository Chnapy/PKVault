import { Group, type ComboboxItem, type OptionsFilter } from '@mantine/core';
import React, { startTransition } from "react";
import { EntityContext, type StaticSpeciesData } from '../../../data/sdk/model';
import { SpeciesImg } from '../../../img/species-img';
import { useTranslate } from '../../../translate/i18n';
import { UISpriteSizeWrapper } from '../../sprite-img/ui-sprite-size-wrapper';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';

export type UIFilterSpeciesProps = UIAutocompleteProps & {
    staticSpecies: StaticSpeciesData;
};

export const UIFilterSpecies: React.FC<UIFilterSpeciesProps> = ({ staticSpecies, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allSpecies = React.useMemo(() => Object.values(staticSpecies)
        .map(species => [ species.id, Object.values(species.forms)[ 0 ]?.find(f => !f.isBattleOnly)?.name ] as const)
        .filter((v): v is [ number, string ] => typeof v[ 1 ] === 'string'),
        [ staticSpecies ]);

    const search: OptionsFilter = ({ search, options: _options, limit }) => {
        search = search.trim().toLowerCase();
        const options = _options as ComboboxItem[];

        const speciesId = +search;

        if (!Number.isNaN(speciesId))
            return options.filter(({ value }) => value.includes(search))
                .sort((v1, v2) => v1.value.startsWith(search)
                    ? v2.value.startsWith(search)
                        ? 0
                        : -1
                    : 1)
                .slice(0, limit);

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
        ? allSpecies.map(([ species, name ]): ComboboxItem => ({
            value: species.toString(),
            label: name,
        }))
        : undefined;

    const species = value
        ? allSpecies.find(([ species, name ]) => value === name)?.[ 0 ]
        : undefined;

    return <UIAutocomplete
        label={t('filters.species')}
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
        leftSection={!!species && <UISpriteSizeWrapper component='span' speciesSize='xs'>
            <SpeciesImg species={species} context={EntityContext.Gen9a} form={0} />
        </UISpriteSizeWrapper>}
        renderOption={opt => {
            const species = +opt.option.value;
            const name = (opt.option as ComboboxItem).label;

            return <UISpriteSizeWrapper component={Group} speciesSize='xs' wrap='nowrap'>
                <SpeciesImg species={species} context={EntityContext.Gen9a} form={0} />

                <span style={{ whiteSpace: 'nowrap' }}>
                    #{species} - {name}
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
