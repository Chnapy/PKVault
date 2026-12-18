import { Group, InputWrapper } from '@mantine/core';
import type React from 'react';
import { Gender } from '../../data/sdk/model';
import { useStaticData } from '../../hooks/use-static-data';
import { useTranslate } from '../../translate/i18n';
import { UIFilterAbilities } from '../../ui/form/filter-species/ui-filter-ability';
import { UIFilterItems } from '../../ui/form/filter-species/ui-filter-item';
import { UIFilterSpecies } from '../../ui/form/filter-species/ui-filter-species';
import { UIFilterTypes } from '../../ui/form/filter-species/ui-filter-types';
import { UISegmentedControl } from '../../ui/form/select/ui-segmented-control';
import { UIGender } from '../../ui/icon/ui-gender';
import { UIShinyIcon } from '../../ui/icon/ui-shiny-icon';
import { UIFilterOriginGame } from '../../ui/form/filter-species/ui-filter-origin-game';

export const StorageFiltersContent: React.FC = () => {
    const { t } = useTranslate();

    const staticData = useStaticData();

    return <>
        <Group component='form'>

            <UIFilterSpecies
                staticSpecies={staticData.species}
                name='filter-species'
                value={''}
                onChange={(value) => {
                }}
                comboboxProps={{
                    position: 'right-start'
                }}
                size='xs'
            />

            <UIFilterItems
                staticItems={staticData.items.items}
                name='filter-item'
                value={''}
                onChange={(value) => {
                }}
                comboboxProps={{
                    position: 'right-start'
                }}
                size='xs'
            />

            <UIFilterAbilities
                staticAbilities={staticData.abilities}
                name='filter-ability'
                value={''}
                onChange={(value) => {
                }}
                comboboxProps={{
                    position: 'right-start'
                }}
                size='xs'
            />

            <InputWrapper label={t('dex.filters.gender')}>
                <UISegmentedControl
                    name='gender'
                    controlLabel={t('dex.filters.gender')}
                    value={'all'}
                    data={[
                        { value: 'all', label: t('all') },
                        ...Object.values(Gender).map(gender => ({
                            value: gender.toString(),
                            label: gender === Gender.Genderless ? '-' : <UIGender gender={gender} />,
                        })),
                    ]}
                    onChange={(value) => { }}
                    size='sm'
                    lh={1}
                />
            </InputWrapper>

            <InputWrapper label={t('dex.filters.shiny')}>
                <UISegmentedControl
                    name='shiny'
                    controlLabel={t('dex.filters.shiny')}
                    value={'all'}
                    data={[
                        { value: 'all', label: t('all') },
                        { value: 'shiny', label: <UIShinyIcon /> },
                        { value: 'not-shiny', label: <UIShinyIcon disabled /> },
                    ]}
                    onChange={(value) => { }}
                    size='sm'
                    lh={1}
                />
            </InputWrapper>

            <UIFilterTypes
                name='filter-type'
                staticTypes={staticData.types}
                value={[ 1, 3 ]}
                onChange={(value) => { }}
                size='xs'
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
            />

            <UIFilterOriginGame
                name='filter-origin-game'
                staticVersions={staticData.versions}
                value={''}
                onChange={(value) => { }}
                size='xs'
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
            />
        </Group>
    </>;
};
