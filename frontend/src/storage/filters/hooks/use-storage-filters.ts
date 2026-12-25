import React from 'react';
import type { GameVersion, Gender, InventoryItemDTO, PkmSaveDTO, PkmVariantDTO } from '../../../data/sdk/model';
import { useStaticData } from '../../../hooks/use-static-data';
import { Route } from '../../../routes/storage';

export const useStorageFilter = () => {
    const staticData = useStaticData();

    const filterSpeciesName = Route.useSearch({ select: (search) => search.filterSpeciesName });
    const filterItemName = Route.useSearch({ select: (search) => search.filterItemName });
    const filterAbilityName = Route.useSearch({ select: (search) => search.filterAbilityName });
    const filterNatureName = Route.useSearch({ select: (search) => search.filterNatureName });
    const filterShiny = Route.useSearch({ select: (search) => search.filterShiny });
    const filterAlpha = Route.useSearch({ select: (search) => search.filterAlpha });
    const filterHasRibbons = Route.useSearch({ select: (search) => search.filterHasRibbons });
    const filterHiddenAbility = Route.useSearch({ select: (search) => search.filterHiddenAbility });
    const filterGenders = Route.useSearch({ select: (search) => search.filterGenders as Gender[] | undefined });
    const filterTypes = Route.useSearch({ select: (search) => search.filterTypes });
    const filterOriginGames = Route.useSearch({ select: (search) => search.filterOriginGames });

    const filterFn = React.useCallback((pkm: PkmVariantDTO | PkmSaveDTO): boolean => {
        if (filterSpeciesName) {
            const name = staticData.species[ pkm.species ]?.forms[ 9 ]?.[ 0 ]?.name;
            if (!name?.toLowerCase().includes(filterSpeciesName.toLowerCase()))
                return false;
        }

        if (filterItemName) {
            if (pkm.heldItem <= 0)
                return false;
            const name = staticData.getItem(pkm.version, pkm.heldItem)?.name;
            if (!name?.toLowerCase().includes(filterItemName.toLowerCase()))
                return false;
        }

        if (filterAbilityName) {
            if (pkm.ability <= 0)
                return false;
            const name = staticData.abilities[ pkm.ability ]?.name;
            if (!name?.toLowerCase().includes(filterAbilityName.toLowerCase()))
                return false;
        }

        if (filterNatureName) {
            const name = staticData.natures[ pkm.nature ]?.name;
            if (!name?.toLowerCase().includes(filterNatureName.toLowerCase()))
                return false;
        }

        if (filterShiny?.length) {
            if (!filterShiny.includes(pkm.isShiny))
                return false;
        }

        if (filterAlpha?.length) {
            if (!filterAlpha.includes(pkm.isAlpha))
                return false;
        }

        if (filterHasRibbons?.length) {
            const hasRibbons = !!pkm.ribbons && Object.keys(pkm.ribbons).length > 0;
            if (!filterHasRibbons.includes(hasRibbons))
                return false;
        }

        if (filterHiddenAbility?.length) {
            if (!filterHiddenAbility.includes(pkm.isAbilityHidden))
                return false;
        }

        if (filterGenders?.length) {
            if (!filterGenders.includes(pkm.gender))
                return false;
        }

        if (filterTypes?.length) {
            if (!pkm.types.some(type => filterTypes.includes(type)))
                return false;
        }

        if (filterOriginGames?.length) {
            const versions: GameVersion[] = [
                pkm.version,
                ...staticData.versions[ pkm.version ]?.children ?? [],
                ...staticData.versions[ pkm.version ]?.children.flatMap(v => staticData.versions[ v ]?.children ?? []) ?? []
            ];

            if (!versions.some(v => filterOriginGames.includes(v)))
                return false;
        }

        return true;
    }, [ filterAbilityName, filterAlpha, filterGenders, filterHasRibbons, filterHiddenAbility, filterItemName, filterNatureName, filterOriginGames, filterShiny, filterSpeciesName, filterTypes, staticData ]);

    const filterItemFn = React.useCallback((value: InventoryItemDTO): boolean => {
        if (filterItemName) {
            const item = staticData.getItem(value.version, value.item);
            const name = item?.name;
            if (!name?.toLowerCase().includes(filterItemName.toLowerCase()))
                return false;
        }

        return true;
    }, [ filterItemName, staticData ]);

    return React.useCallback((value: PkmVariantDTO[] | PkmSaveDTO | InventoryItemDTO) => {
        if (Array.isArray(value))
            return value.some(filterFn);

        if ("species" in value)
            return filterFn(value);

        return filterItemFn(value);
    }, [ filterFn, filterItemFn ]);
};
