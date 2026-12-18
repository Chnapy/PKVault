import { Group, type ComboboxItem } from '@mantine/core';
import React from "react";
import { EntityContext, type StaticSpeciesData } from '../../../data/sdk/model';
import { SpeciesImg } from '../../../img/species-img';
import { useTranslate } from '../../../translate/i18n';
import { UISpriteSizeWrapper } from '../../sprite-img/ui-sprite-size-wrapper';
import { useDebouncedInput } from '../hooks/use-debounced-input';
import { UIAutocomplete, type UIAutocompleteProps } from '../select/ui-autocomplete';
import { AutocompleteFilterFn } from '../select/utils/autocomplete-filter-fn';

export type UIFilterSpeciesProps = UIAutocompleteProps & {
    staticSpecies: StaticSpeciesData;
};

export const UIFilterSpecies: React.FC<UIFilterSpeciesProps> = ({ staticSpecies, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allSpecies = React.useMemo(() => Object.values(staticSpecies)
        .map(species => [ species.id, Object.values(species.forms)[ 0 ]?.find(f => !f.isBattleOnly)?.name ] as const)
        .filter((v): v is [ number, string ] => typeof v[ 1 ] === 'string'),
        [ staticSpecies ]);

    const { value, onChange: onChangeDebounced } = useDebouncedInput({
        value: searchValue ?? '',
        onChange,
        delay: 500,
    });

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
        onChange={onChangeDebounced}
        data={data}
        filter={AutocompleteFilterFn.filterByIdOrLabel}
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
