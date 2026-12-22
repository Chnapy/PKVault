import { Group } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import type { TFunction } from 'i18next';
import { HashIcon, IdCardIcon, SigmaIcon, StarIcon, TrendingUpIcon, VenusAndMarsIcon } from 'lucide-react';
import type React from 'react';
import { GameVersion, type PkmBaseDTO } from '../../../data/sdk/model';
import { useStaticData } from '../../../hooks/use-static-data';
import { BallImg } from '../../../img/ball-img';
import { getSpeciesNO } from '../../../pokedex/list/dex-item/util/get-species-no';
import { baseTheme } from '../../../ui/base-theme';
import { UIBubble } from '../../../ui/bubble/ui-bubble';
import { UIGender } from '../../../ui/icon/ui-gender';
import { UIGameImg } from '../../../ui/sprite-img/ui-game-img';
import { statsConstants } from '../../../ui/storage/storage-details/content/stats/utils/stats-constants';
import { UIDetailsLevel } from '../../../ui/storage/storage-details/ui-details-level';
import { Ribbon } from '../../details/ribbon/ribbon';
import { ValueWithProgress } from './utils/value-with-progress';

export type FeaturedDataKey = typeof storageFeaturedDataOptions[ number ][ 'key' ];

export type FeaturedDataProps = Pick<
    PkmBaseDTO,
    'level' | 'species' | 'gender' | 'stats' | 'eVs' | 'iVs' | 'contest' | 'ribbons' | 'ball' | 'version' | 'originTrainerName' | 'contextVersion' | 'generation'
>;

type Option = {
    key: string;
    Component: React.FC<FeaturedDataProps>;
    label: (t: TFunction<'ns', undefined>) => string;
    icon?: React.ReactNode;
};

export const storageFeaturedDataOptions = [
    {
        key: 'level',
        Component: ({ level }) => <ValueWithProgress
            value={level}
            maxValue={100}
        >
            <UIDetailsLevel level={level} />
        </ValueWithProgress>,
        label: t => `${t('details.level')}1-100`,
        icon: <TrendingUpIcon />,
    },
    {
        key: 'species',
        Component: ({ species }) => getSpeciesNO(species),
        label: t => t('filters.species'),
        icon: <HashIcon />,
    },
    {
        key: 'gender',
        Component: ({ gender }) => <UIGender gender={gender} />,
        label: t => t('filters.genders'),
        icon: <VenusAndMarsIcon />,
    },
    {
        key: 'stats-total',
        Component: ({ stats }) => <ValueWithProgress
            value={stats.reduce((v, acc) => v + acc, 0)}
            maxValue={statsConstants.maxStat * stats.length}
        />,
        label: t => `${t('details.stats.title')} - ${t('total')}`,
        icon: <SigmaIcon />,
    },
    {
        key: 'stats-hp',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 0 ] ?? 0}
            color={baseTheme.other.stats.hp}
            maxValue={statsConstants.maxStat}
        />,
        label: t => `${t('details.stats.title')} - ${t('details.stats.hp')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.hp} />,
    },
    {
        key: 'stats-atk',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 1 ] ?? 0}
            color={baseTheme.other.stats.atk}
            maxValue={statsConstants.maxStat}
        />,
        label: t => `${t('details.stats.title')} - ${t('details.stats.atk')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.atk} />,
    },
    {
        key: 'stats-def',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 2 ] ?? 0}
            color={baseTheme.other.stats.def}
            maxValue={statsConstants.maxStat}
        />,
        label: t => `${t('details.stats.title')} - ${t('details.stats.def')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.def} />,
    },
    {
        key: 'stats-spa',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 3 ] ?? 0}
            color={baseTheme.other.stats.spa}
            maxValue={statsConstants.maxStat}
        />,
        label: t => `${t('details.stats.title')} - ${t('details.stats.spa')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spa} />,
    },
    {
        key: 'stats-spd',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 4 ] ?? 0}
            color={baseTheme.other.stats.spd}
            maxValue={statsConstants.maxStat}
        />,
        label: t => `${t('details.stats.title')} - ${t('details.stats.spd')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spd} />,
    },
    {
        key: 'stats-spe',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 5 ] ?? 0}
            color={baseTheme.other.stats.spe}
            maxValue={statsConstants.maxStat}
        />,
        label: t => `${t('details.stats.title')} - ${t('details.stats.spe')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spe} />,
    },
    {
        key: 'ev-total',
        Component: ({ eVs, generation }) => <ValueWithProgress
            value={eVs.reduce((v, acc) => v + acc, 0)}
            color='blue'
            maxValue={generation > 2 ? statsConstants.maxEvTotal : statsConstants.maxEvTotalGB}
        />,
        label: t => `${t('details.stats.evs.ev')} - ${t('total')}`,
        icon: <SigmaIcon />,
    },
    {
        key: 'ev-hp',
        Component: ({ eVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={eVs[ 0 ] ?? 0}
                color={baseTheme.other.stats.hp}
                maxValue={staticData.versions[ contextVersion ]?.maxEV}
            />;
        },
        label: t => `${t('details.stats.evs.ev')} - ${t('details.stats.hp')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.hp} />,
    },
    {
        key: 'ev-atk',
        Component: ({ eVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={eVs[ 1 ] ?? 0}
                color={baseTheme.other.stats.atk}
                maxValue={staticData.versions[ contextVersion ]?.maxEV}
            />;
        },
        label: t => `${t('details.stats.evs.ev')} - ${t('details.stats.atk')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.atk} />,
    },
    {
        key: 'ev-def',
        Component: ({ eVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={eVs[ 2 ] ?? 0}
                color={baseTheme.other.stats.def}
                maxValue={staticData.versions[ contextVersion ]?.maxEV}
            />;
        },
        label: t => `${t('details.stats.evs.ev')} - ${t('details.stats.def')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.def} />,
    },
    {
        key: 'ev-spa',
        Component: ({ eVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={eVs[ 3 ] ?? 0}
                color={baseTheme.other.stats.spa}
                maxValue={staticData.versions[ contextVersion ]?.maxEV}
            />;
        },
        label: t => `${t('details.stats.evs.ev')} - ${t('details.stats.spa')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spa} />,
    },
    {
        key: 'ev-spd',
        Component: ({ eVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={eVs[ 4 ] ?? 0}
                color={baseTheme.other.stats.spd}
                maxValue={staticData.versions[ contextVersion ]?.maxEV}
            />;
        },
        label: t => `${t('details.stats.evs.ev')} - ${t('details.stats.spd')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spd} />,
    },
    {
        key: 'ev-spe',
        Component: ({ eVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={eVs[ 5 ] ?? 0}
                color={baseTheme.other.stats.spe}
                maxValue={staticData.versions[ contextVersion ]?.maxEV}
            />;
        },
        label: t => `${t('details.stats.evs.ev')} - ${t('details.stats.spe')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spe} />,
    },
    {
        key: 'iv-total',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            const maxIv = staticData.versions[ contextVersion ]?.maxIV;

            return <ValueWithProgress
                value={iVs.reduce((v, acc) => v + acc, 0)}
                color='green'
                maxValue={maxIv ? maxIv * iVs.length : maxIv}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('total')}`,
        icon: <SigmaIcon />,
    },
    {
        key: 'iv-hp',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={iVs[ 0 ] ?? 0}
                color={baseTheme.other.stats.hp}
                maxValue={staticData.versions[ contextVersion ]?.maxIV}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('details.stats.hp')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.hp} />,
    },
    {
        key: 'iv-atk',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={iVs[ 1 ] ?? 0}
                color={baseTheme.other.stats.atk}
                maxValue={staticData.versions[ contextVersion ]?.maxIV}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('details.stats.atk')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.atk} />,
    },
    {
        key: 'iv-def',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={iVs[ 2 ] ?? 0}
                color={baseTheme.other.stats.def}
                maxValue={staticData.versions[ contextVersion ]?.maxIV}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('details.stats.def')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.def} />,
    },
    {
        key: 'iv-spa',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={iVs[ 3 ] ?? 0}
                color={baseTheme.other.stats.spa}
                maxValue={staticData.versions[ contextVersion ]?.maxIV}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('details.stats.spa')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spa} />,
    },
    {
        key: 'iv-spd',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={iVs[ 4 ] ?? 0}
                color={baseTheme.other.stats.spd}
                maxValue={staticData.versions[ contextVersion ]?.maxIV}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('details.stats.spd')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spd} />,
    },
    {
        key: 'iv-spe',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            return <ValueWithProgress
                value={iVs[ 5 ] ?? 0}
                color={baseTheme.other.stats.spe}
                maxValue={staticData.versions[ contextVersion ]?.maxIV}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('details.stats.spe')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.stats.spe} />,
    },
    {
        key: 'iv-perfect-count',
        Component: ({ iVs, contextVersion }) => {
            const staticData = useStaticData();

            const maxIv = staticData.versions[ contextVersion ]?.maxIV;
            const value = iVs.filter(iv => maxIv && iv >= maxIv).length;
            if (value === 0)
                return null;

            return <ValueWithProgress
                value={value}
                color='green'
                maxValue={iVs.length}
            />;
        },
        label: t => `${t('details.stats.ivs.iv')} - ${t('storage.featured-data.iv-perfect-count')}`,
        icon: <StarIcon />,
    },
    {
        key: 'contest-cool',
        Component: ({ contest }) => {
            if (!contest)
                return null;

            return <ValueWithProgress
                value={contest[ 0 ] ?? 0}
                color={baseTheme.other.contest.cool}
                maxValue={statsConstants.maxContest}
            />;
        },
        label: t => `${t('details.contest')} - ${t('details.contest.cool')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.contest.cool} />,
    },
    {
        key: 'contest-beauty',
        Component: ({ contest }) => {
            if (!contest)
                return null;

            return <ValueWithProgress
                value={contest[ 1 ] ?? 0}
                color={baseTheme.other.contest.beauty}
                maxValue={statsConstants.maxContest}
            />;
        },
        label: t => `${t('details.contest')} - ${t('details.contest.beauty')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.contest.beauty} />,
    },
    {
        key: 'contest-cute',
        Component: ({ contest }) => {
            if (!contest)
                return null;

            return <ValueWithProgress
                value={contest[ 2 ] ?? 0}
                color={baseTheme.other.contest.cute}
                maxValue={statsConstants.maxContest}
            />;
        },
        label: t => `${t('details.contest')} - ${t('details.contest.cute')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.contest.cute} />,
    },
    {
        key: 'contest-smart',
        Component: ({ contest }) => {
            if (!contest)
                return null;

            return <ValueWithProgress
                value={contest[ 3 ] ?? 0}
                color={baseTheme.other.contest.smart}
                maxValue={statsConstants.maxContest}
            />;
        },
        label: t => `${t('details.contest')} - ${t('details.contest.smart')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.contest.smart} />,
    },
    {
        key: 'contest-tough',
        Component: ({ contest }) => {
            if (!contest)
                return null;

            return <ValueWithProgress
                value={contest[ 4 ] ?? 0}
                color={baseTheme.other.contest.tough}
                maxValue={statsConstants.maxContest}
            />;
        },
        label: t => `${t('details.contest')} - ${t('details.contest.tough')}`,
        icon: <UIBubble p='sm' m='sm' bg={baseTheme.other.contest.tough} />,
    },
    {
        key: 'ribbon-count',
        Component: ({ ribbons }) => {
            const keys = Object.keys(ribbons ?? {});
            const firstRibbonKey = keys[ 0 ];
            if (!firstRibbonKey)
                return null;

            return <Group gap='xs' fz='md' fw='bold'>
                {keys.length > 1 && keys.length}
                <Ribbon name={firstRibbonKey} count={ribbons![ firstRibbonKey ]!} h={20} />
            </Group>;
        },
        label: t => t('storage.featured-data.ribbon-count'),
        icon: <Ribbon name='RibbonEffort' count={1} h={20} mx={-2} />,
    },
    {
        key: 'ball',
        Component: ({ ball }) => <BallImg item={ball} style={{ margin: -6 }} />,
        label: t => t('details.ball'),
        icon: <BallImg item={4} style={{ margin: -7 }} />,
    },
    {
        key: 'origin-game',
        Component: ({ version }) => <UIGameImg version={version} size={20} style={{ borderRadius: 0 }} />,
        label: t => t('details.origin'),
        icon: <UIGameImg version={GameVersion.Any} size='1lh' style={{ marginInline: -4 }} />,
    },
    {
        key: 'origin-trainer',
        Component: ({ originTrainerName }) => originTrainerName,
        label: t => t('save.ot'),
        icon: <IdCardIcon />,
    },
] as const satisfies Option[];

export const useFeaturedDataKey = () => useLocalStorage<FeaturedDataKey>({
    key: 'featured-data-key',
    defaultValue: 'level',
});
