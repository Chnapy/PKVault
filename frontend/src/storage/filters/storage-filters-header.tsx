import { Divider, Group, Image, rem } from '@mantine/core';
import React from 'react';
import type { GameVersion, Gender } from '../../data/sdk/model';
import { useStaticData } from '../../hooks/use-static-data';
import { Route } from '../../routes/storage';
import { UIAlphaIcon } from '../../ui/icon/ui-alpha-icon';
import { UIGender } from '../../ui/icon/ui-gender';
import { UIShinyIcon } from '../../ui/icon/ui-shiny-icon';
import { UIGameImg } from '../../ui/sprite-img/ui-game-img';
import { getTypeImg } from '../../ui/type-item/util/get-type-img';
import { AwardIcon, ChevronRightIcon, EyeOffIcon } from 'lucide-react';

export const StorageFiltersHeader: React.FC = () => {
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

    const parts = [
        filterSpeciesName,
        filterItemName,
        filterAbilityName,
        filterHiddenAbility?.length
            ? filterHiddenAbility.map((isHidden, i) => <EyeOffIcon key={i} height='1lh' style={{ opacity: isHidden ? 1 : 0.35 }} />)
            : undefined,
        filterShiny?.length
            ? filterShiny.map((shiny, i) => <UIShinyIcon key={i} disabled={!shiny} />)
            : undefined,
        filterAlpha?.length
            ? filterAlpha.map((alpha, i) => <UIAlphaIcon key={i} gameHasAlpha={alpha} />)
            : undefined,
        filterGenders?.length
            ? filterGenders.map(gender => <UIGender key={gender} gender={gender} />)
            : undefined,
        filterTypes?.length
            ? filterTypes.map(type => <Image key={type} src={getTypeImg(type).img} h='1lh' w='auto' bdrs='md' />)
            : undefined,
        filterNatures?.length
            ? filterNatures.map(nature => staticData.natures[ nature ]?.name).filter(Boolean).join(', ')
            : undefined,
        filterHasRibbons?.length
            ? filterHasRibbons.map((hasRibbons, i) => <AwardIcon key={i} height='1lh' style={{ opacity: hasRibbons ? 1 : 0.35 }} />)
            : undefined,
        filterOriginGames?.length
            ? filterOriginGames.map(version => <UIGameImg key={version} version={version as GameVersion} size='1lh' />)
            : undefined,
    ].filter(Boolean);

    return <Group wrap='nowrap'>
        {parts.map((part, i) => <React.Fragment key={i}>
            {i === 0
                ? <ChevronRightIcon style={{ marginInline: rem(-4) }} />
                : <Divider orientation='vertical' style={{ '--divider-color': 'currentColor' }} />}
            <Group gap='sm' wrap='nowrap'>
                {part}
            </Group>
        </React.Fragment>)}
    </Group>;
};
