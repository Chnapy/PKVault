import { Group } from '@mantine/core';
import type React from 'react';
import type { Gender } from '../../data/sdk/model';
import { useStaticData } from '../../hooks/use-static-data';
import { Route } from '../../routes/storage';
import { UIFilterAbilities } from '../../ui/form/filter-species/ui-filter-ability';
import { UIFilterGenders } from '../../ui/form/filter-species/ui-filter-gender';
import { UIFilterItems } from '../../ui/form/filter-species/ui-filter-item';
import { UIFilterOriginGame } from '../../ui/form/filter-species/ui-filter-origin-game';
import { UIFilterShiny } from '../../ui/form/filter-species/ui-filter-shiny';
import { UIFilterSpecies } from '../../ui/form/filter-species/ui-filter-species';
import { UIFilterTypes } from '../../ui/form/filter-species/ui-filter-types';

export const StorageFiltersContent: React.FC = () => {
    const staticData = useStaticData();

    const filterSpeciesName = Route.useSearch({ select: (search) => search.filterSpeciesName });
    const filterItemName = Route.useSearch({ select: (search) => search.filterItemName });
    const filterAbilityName = Route.useSearch({ select: (search) => search.filterAbilityName });
    const filterShiny = Route.useSearch({ select: (search) => search.filterShiny });
    const filterGenders = Route.useSearch({ select: (search) => search.filterGenders as Gender[] | undefined });
    const filterTypes = Route.useSearch({ select: (search) => search.filterTypes });
    const filterOriginGames = Route.useSearch({ select: (search) => search.filterOriginGames });

    const navigate = Route.useNavigate();

    return <>
        <Group component='form'>

            <UIFilterSpecies
                staticSpecies={staticData.species}
                name='filter-species'
                value={filterSpeciesName}
                onChange={(value) => {
                    navigate({
                        search: {
                            filterSpeciesName: value || undefined,
                        },
                    });
                }}
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
                size='xs'
            />

            <UIFilterItems
                staticItems={staticData.items.items}
                name='filter-item'
                value={filterItemName}
                onChange={(value) => {
                    navigate({
                        search: {
                            filterItemName: value || undefined,
                        },
                    });
                }}
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
                size='xs'
            />

            <UIFilterAbilities
                staticAbilities={staticData.abilities}
                name='filter-ability'
                value={filterAbilityName}
                onChange={(value) => {
                    navigate({
                        search: {
                            filterAbilityName: value || undefined,
                        },
                    });
                }}
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
                size='xs'
            />

            <UIFilterShiny
                name='filter-shiny'
                value={filterShiny}
                onChange={(value) => {
                    navigate({
                        search: {
                            filterShiny: value.length > 0 ? value : undefined,
                        },
                    });
                }}
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
                size='xs'
            />

            <UIFilterGenders
                name='filter-genders'
                value={filterGenders}
                onChange={(value) => {
                    navigate({
                        search: {
                            filterGenders: value.length > 0 ? value : undefined,
                        },
                    });
                }}
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
                size='xs'
            />

            <UIFilterTypes
                name='filter-type'
                staticTypes={staticData.types}
                value={filterTypes}
                onChange={(value) => {
                    navigate({
                        search: {
                            filterTypes: value.length > 0 ? value : undefined,
                        },
                    });
                }}
                size='xs'
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
            />

            <UIFilterOriginGame
                name='filter-origin-game'
                staticVersions={staticData.versions}
                value={filterOriginGames}
                onChange={(value) => {
                    navigate({
                        search: {
                            filterOriginGames: value.length > 0 ? value : undefined,
                        },
                    });
                }}
                size='xs'
                comboboxProps={{
                    position: 'right-start',
                    width: 'auto',
                }}
            />
        </Group>
    </>;
};
