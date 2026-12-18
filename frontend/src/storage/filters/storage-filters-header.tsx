import { Divider, Group, Image } from '@mantine/core';
import React from 'react';
import type { GameVersion, Gender } from '../../data/sdk/model';
import { Route } from '../../routes/storage';
import { UIGender } from '../../ui/icon/ui-gender';
import { UIShinyIcon } from '../../ui/icon/ui-shiny-icon';
import { UIGameImg } from '../../ui/sprite-img/ui-game-img';
import { getTypeImg } from '../../ui/type-item/util/get-type-img';

export const StorageFiltersHeader: React.FC = () => {
    // const staticData = useStaticData();

    const filterSpeciesName = Route.useSearch({ select: (search) => search.filterSpeciesName });
    const filterItemName = Route.useSearch({ select: (search) => search.filterItemName });
    const filterAbilityName = Route.useSearch({ select: (search) => search.filterAbilityName });
    const filterShiny = Route.useSearch({ select: (search) => search.filterShiny });
    const filterGenders = Route.useSearch({ select: (search) => search.filterGenders as Gender[] | undefined });
    const filterTypes = Route.useSearch({ select: (search) => search.filterTypes });
    const filterOriginGames = Route.useSearch({ select: (search) => search.filterOriginGames });

    const parts = [
        filterSpeciesName,
        filterItemName,
        filterAbilityName,
        filterShiny?.length
            ? filterShiny.map((shiny, i) => <UIShinyIcon key={i} disabled={!shiny} />)
            : undefined,
        filterGenders?.length
            ? filterGenders.map(gender => <UIGender key={gender} gender={gender} />)
            : undefined,
        filterTypes?.length
            ? filterTypes.map(type => <Image key={type} src={getTypeImg(type).img} h='1lh' w='auto' bdrs='md' />)
            : undefined,
        filterOriginGames?.length
            ? filterOriginGames.map(version => <UIGameImg key={version} version={version as GameVersion} size='1lh' />)
            : undefined,
    ].filter(Boolean);

    return <Group wrap='nowrap'>
        {parts.map((part, i) => <React.Fragment key={i}>
            <Divider orientation='vertical' style={{ '--divider-color': 'currentColor' }} />
            <Group gap='xs' wrap='nowrap'>
                {part}
            </Group>
        </React.Fragment>)}
    </Group>;
};
