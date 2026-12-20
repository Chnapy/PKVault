import { useLocalStorage } from '@mantine/hooks';
import { CatIcon, ChartColumnBigIcon, ChartColumnIcon, ChartNoAxesCombinedIcon, ChartRadarIcon, IdCardIcon, RibbonIcon, SigmaIcon, StarIcon, TrendingUpIcon, VenusAndMarsIcon } from 'lucide-react';
import type React from 'react';
import type { PkmBaseDTO } from '../../../data/sdk/model';
import { useStaticData } from '../../../hooks/use-static-data';
import { BallImg } from '../../../img/ball-img';
import { getSpeciesNO } from '../../../pokedex/list/dex-item/util/get-species-no';
import { baseTheme } from '../../../ui/base-theme';
import { UIBallIcon } from '../../../ui/icon/ui-ball-icon';
import { UIGender } from '../../../ui/icon/ui-gender';
import { UIGameImg } from '../../../ui/sprite-img/ui-game-img';
import { statsConstants } from '../../../ui/storage/storage-details/content/stats/utils/stats-constants';
import { UIDetailsLevel } from '../../../ui/storage/storage-details/ui-details-level';
import { ValueWithProgress } from './utils/value-with-progress';

export type FeaturedDataKey = typeof storageFeaturedDataOptions[ number ][ 'key' ];

export type FeaturedDataProps = Pick<
    PkmBaseDTO,
    'level' | 'species' | 'gender' | 'stats' | 'eVs' | 'iVs' | 'contest' | 'ribbons' | 'ball' | 'version' | 'originTrainerName' | 'contextVersion' | 'generation'
>;

type Option = {
    key: string;
    Component: React.FC<FeaturedDataProps>;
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
        icon: <TrendingUpIcon />,
    },
    {
        key: 'species',
        Component: ({ species }) => getSpeciesNO(species),
        icon: <CatIcon />,
    },
    {
        key: 'gender',
        Component: ({ gender }) => <UIGender gender={gender} />,
        icon: <VenusAndMarsIcon />,
    },
    {
        key: 'stats-total',
        Component: ({ stats }) => <ValueWithProgress
            value={stats.reduce((v, acc) => v + acc, 0)}
            maxValue={statsConstants.maxStat * stats.length}
        />,
        icon: <SigmaIcon />,
    },
    {
        key: 'stats-hp',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 0 ] ?? 0}
            color={baseTheme.other.stats.hp}
            maxValue={statsConstants.maxStat}
        />,
        icon: <ChartColumnBigIcon />,
    },
    {
        key: 'stats-atk',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 1 ] ?? 0}
            color={baseTheme.other.stats.atk}
            maxValue={statsConstants.maxStat}
        />,
        icon: <ChartColumnBigIcon />,
    },
    {
        key: 'stats-def',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 2 ] ?? 0}
            color={baseTheme.other.stats.def}
            maxValue={statsConstants.maxStat}
        />,
        icon: <ChartColumnBigIcon />,
    },
    {
        key: 'stats-spa',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 3 ] ?? 0}
            color={baseTheme.other.stats.spa}
            maxValue={statsConstants.maxStat}
        />,
        icon: <ChartColumnBigIcon />,
    },
    {
        key: 'stats-spd',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 4 ] ?? 0}
            color={baseTheme.other.stats.spd}
            maxValue={statsConstants.maxStat}
        />,
        icon: <ChartColumnBigIcon />,
    },
    {
        key: 'stats-spe',
        Component: ({ stats }) => <ValueWithProgress
            value={stats[ 5 ] ?? 0}
            color={baseTheme.other.stats.spe}
            maxValue={statsConstants.maxStat}
        />,
        icon: <ChartColumnBigIcon />,
    },
    {
        key: 'ev-total',
        Component: ({ eVs, generation }) => <ValueWithProgress
            value={eVs.reduce((v, acc) => v + acc, 0)}
            color='blue'
            maxValue={generation > 2 ? statsConstants.maxEvTotal : statsConstants.maxEvTotalGB}
        />,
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
        icon: <ChartNoAxesCombinedIcon />,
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
        icon: <ChartNoAxesCombinedIcon />,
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
        icon: <ChartNoAxesCombinedIcon />,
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
        icon: <ChartNoAxesCombinedIcon />,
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
        icon: <ChartNoAxesCombinedIcon />,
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
        icon: <ChartNoAxesCombinedIcon />,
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
        icon: <ChartColumnIcon />,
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
        icon: <ChartColumnIcon />,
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
        icon: <ChartColumnIcon />,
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
        icon: <ChartColumnIcon />,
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
        icon: <ChartColumnIcon />,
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
        icon: <ChartColumnIcon />,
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
        icon: <ChartRadarIcon />,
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
        icon: <ChartRadarIcon />,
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
        icon: <ChartRadarIcon />,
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
        icon: <ChartRadarIcon />,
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
        icon: <ChartRadarIcon />,
    },
    {
        key: 'ribbon-count',
        Component: ({ ribbons }) => ribbons && Object.keys(ribbons).length,
        icon: <RibbonIcon />,
    },
    {
        key: 'ball',
        Component: ({ ball }) => <BallImg item={ball} style={{ margin: -6 }} />,
        icon: <BallImg item={4} style={{ margin: -7 }} />,
    },
    {
        key: 'origin-game',
        Component: ({ version }) => <UIGameImg version={version} size={20} style={{ borderRadius: 0 }} />,
        icon: <UIBallIcon />,
    },
    {
        key: 'origin-trainer',
        Component: ({ originTrainerName }) => originTrainerName,
        icon: <IdCardIcon />,
    },
] as const satisfies Option[];

export const useFeaturedDataKey = () => useLocalStorage<FeaturedDataKey>({
    key: 'featured-data-key',
    defaultValue: 'level',
});
