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
            label: t(`storage.featured-data.${opt.key}`),
            disabled: opt.key === featuredDataKey,
            icon: opt.icon,
        }))}
        groups={[
            {
                group: t('storage.featured-data.group.basics'),
                items: [
                    'level',
                    'species',
                    'gender',
                ],
            },
            {
                group: t('storage.featured-data.group.stats'),
                items: [
                    'stats-total',
                    'stats-hp',
                    'stats-atk',
                    'stats-def',
                    'stats-spa',
                    'stats-spd',
                    'stats-spe',
                    'ev-total',
                    'ev-hp',
                    'ev-atk',
                    'ev-def',
                    'ev-spa',
                    'ev-spd',
                    'ev-spe',
                    'iv-total',
                    'iv-hp',
                    'iv-atk',
                    'iv-def',
                    'iv-spa',
                    'iv-spd',
                    'iv-spe',
                    'iv-perfect-count',
                    'contest-cool',
                    'contest-beauty',
                    'contest-cute',
                    'contest-smart',
                    'contest-tough',
                    'ribbon-count',
                ],
            },
            {
                group: t('storage.featured-data.group.origin'),
                items: [
                    'ball',
                    'origin-game',
                    'origin-trainer',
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
