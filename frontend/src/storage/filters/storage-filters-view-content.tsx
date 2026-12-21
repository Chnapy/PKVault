import { useMatches } from '@mantine/core';
import type React from 'react';
import { useTranslate } from '../../translate/i18n';
import { UISelect } from '../../ui/form/select/ui-select';
import { storageFeaturedDataOptions, useFeaturedDataKey, type FeaturedDataKey } from '../item/featured-data/storage-featured-data-options';

export const StorageFiltersViewContent: React.FC = () => {
    const { t } = useTranslate();

    const [ featuredDataKey, setFeaturedDataKey ] = useFeaturedDataKey();

    const { size } = useMatches({
        base: {
            size: 'xs',
        },
        sm: {
            size: 'sm',
        },
    });

    return <UISelect<FeaturedDataKey>
        name='featured-data-input'
        controlLabel={t('action.select')}
        label={t('storage.featured-data.label')}
        value={featuredDataKey}
        leftSection={storageFeaturedDataOptions.find(opt => opt.key === featuredDataKey)?.icon}
        data={storageFeaturedDataOptions.map(opt => ({
            value: opt.key,
            label: opt.label(t),
            disabled: opt.key === featuredDataKey,
            icon: opt.icon,
        }))}
        groups={[
            {
                group: t('details.summary.title'),
                items: [
                    'level',
                    'species',
                    'gender',
                ],
            },
            {
                group: t('details.stats.title'),
                items: [
                    'stats-hp',
                    'stats-atk',
                    'stats-def',
                    'stats-spa',
                    'stats-spd',
                    'stats-spe',
                    'stats-total',
                ],
            },
            {
                group: t('details.stats.ivs.iv'),
                items: [
                    'iv-hp',
                    'iv-atk',
                    'iv-def',
                    'iv-spa',
                    'iv-spd',
                    'iv-spe',
                    'iv-perfect-count',
                    'iv-total',
                ],
            },
            {
                group: t('details.stats.evs.ev'),
                items: [
                    'ev-hp',
                    'ev-atk',
                    'ev-def',
                    'ev-spa',
                    'ev-spd',
                    'ev-spe',
                    'ev-total',
                ],
            },
            {
                group: t('details.contest'),
                items: [
                    'contest-cool',
                    'contest-beauty',
                    'contest-cute',
                    'contest-smart',
                    'contest-tough',
                    'ribbon-count',
                ],
            },
            {
                group: t('details.origin'),
                items: [
                    'origin-game',
                    'origin-trainer',
                    'ball',
                ],
            },
        ]}
        onChange={value => {
            if (value)
                setFeaturedDataKey(value);
        }}
        size={size}
        comboboxProps={{
            position: 'top',
            width: 'auto',
        }}
        floatingHeight='viewport'
    />;
};
