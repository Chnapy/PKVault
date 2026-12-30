import { Group, useMatches } from '@mantine/core';
import type React from 'react';
import type { Gender } from '../../data/sdk/model';
import { useStaticData } from '../../hooks/use-static-data';
import { Route } from '../../routes/storage';
import { UIFilterAbilities } from '../../ui/form/filter-species/ui-filter-ability';
import { UIFilterAlpha } from '../../ui/form/filter-species/ui-filter-alpha';
import { UIFilterGenders } from '../../ui/form/filter-species/ui-filter-gender';
import { UIFilterHiddenAbility } from '../../ui/form/filter-species/ui-filter-hidden-ability';
import { UIFilterItems } from '../../ui/form/filter-species/ui-filter-item';
import { UIFilterNatures } from '../../ui/form/filter-species/ui-filter-nature';
import { UIFilterOriginGame } from '../../ui/form/filter-species/ui-filter-origin-game';
import { UIFilterRibbons } from '../../ui/form/filter-species/ui-filter-ribbons';
import { UIFilterShiny } from '../../ui/form/filter-species/ui-filter-shiny';
import { UIFilterSpecies } from '../../ui/form/filter-species/ui-filter-species';
import { UIFilterTypes } from '../../ui/form/filter-species/ui-filter-types';

export const StorageFiltersContent: React.FC = () => {
    const staticData = useStaticData();

    const filterSpeciesName = Route.useSearch({ select: (search) => search.filterSpeciesName });
    const filterItemName = Route.useSearch({ select: (search) => search.filterItemName });
    const filterAbilityName = Route.useSearch({ select: (search) => search.filterAbilityName });
    const filterHiddenAbility = Route.useSearch({ select: (search) => search.filterHiddenAbility });
    const filterShiny = Route.useSearch({ select: (search) => search.filterShiny });
    const filterAlpha = Route.useSearch({ select: (search) => search.filterAlpha });
    const filterGenders = Route.useSearch({ select: (search) => search.filterGenders as Gender[] | undefined });
    const filterTypes = Route.useSearch({ select: (search) => search.filterTypes });
    const filterNatures = Route.useSearch({ select: (search) => search.filterNatures });
    const filterHasRibbons = Route.useSearch({ select: (search) => search.filterHasRibbons });
    const filterOriginGames = Route.useSearch({ select: (search) => search.filterOriginGames });

    const navigate = Route.useNavigate();

    const { size } = useMatches({
        base: {
            size: 'xs',
        },
        sm: {
            size: 'sm',
        },
    });

    return <Group>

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
            size={size}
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
            size={size}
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
            size={size}
        />

        <UIFilterHiddenAbility
            name='filter-hidden-ability'
            value={filterHiddenAbility}
            onChange={(value) => {
                navigate({
                    search: {
                        filterHiddenAbility: value.length > 0 ? value : undefined,
                    },
                });
            }}
            comboboxProps={{
                position: 'right-start',
                width: 'auto',
            }}
            size={size}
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
            size={size}
        />

        <UIFilterAlpha
            name='filter-alpha'
            value={filterAlpha}
            onChange={(value) => {
                navigate({
                    search: {
                        filterAlpha: value.length > 0 ? value : undefined,
                    },
                });
            }}
            comboboxProps={{
                position: 'right-start',
                width: 'auto',
            }}
            size={size}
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
            size={size}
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
            comboboxProps={{
                position: 'right-start',
                width: 'auto',
            }}
            size={size}
        />

        <UIFilterNatures
            staticNatures={staticData.natures}
            name='filter-natures'
            value={filterNatures}
            onChange={(value) => {
                navigate({
                    search: {
                        filterNatures: value.length > 0 ? value : undefined,
                    },
                });
            }}
            comboboxProps={{
                position: 'right-start',
                width: 'auto',
            }}
            size={size}
        />

        <UIFilterRibbons
            name='filter-ribbons'
            value={filterHasRibbons}
            onChange={(value) => {
                navigate({
                    search: {
                        filterHasRibbons: value.length > 0 ? value : undefined,
                    },
                });
            }}
            comboboxProps={{
                position: 'right-start',
                width: 'auto',
            }}
            size={size}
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
            comboboxProps={{
                position: 'right-start',
                width: 'auto',
            }}
            size={size}
        />
    </Group>;
};
