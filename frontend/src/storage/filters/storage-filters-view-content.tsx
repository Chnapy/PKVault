import { Group, useMatches } from '@mantine/core';
import type React from 'react';
import { useTranslate } from '../../translate/i18n';
import { UISelect } from '../../ui/form/select/ui-select';

export const StorageFiltersViewContent: React.FC = () => {
    const { t } = useTranslate();

    const { size } = useMatches({
        base: {
            size: 'xs',
        },
        sm: {
            size: 'sm',
        },
    });

    return <Group>
        <UISelect
            name='bottom-right-view'
            controlLabel={t('action.select')}
            label='Data displayed on bottom-right'
            value={''}
            data={[
                { value: 'level', label: 'level' },
                { value: 'species', label: 'species' },
                { value: 'gender', label: 'gender' },

                { value: 'stats-total', label: 'stats-total' },
                { value: 'stats-hp', label: 'stats-hp' },
                { value: 'stats-atk', label: 'stats-atk' },
                { value: 'stats-def', label: 'stats-def' },
                { value: 'stats-asp', label: 'stats-asp' },
                { value: 'stats-dsp', label: 'stats-dsp' },
                { value: 'stats-spe', label: 'stats-spe' },
                { value: 'ev-total', label: 'ev-total' },
                { value: 'ev-hp', label: 'ev-hp' },
                { value: 'ev-atk', label: 'ev-atk' },
                { value: 'ev-def', label: 'ev-def' },
                { value: 'ev-asp', label: 'ev-asp' },
                { value: 'ev-dsp', label: 'ev-dsp' },
                { value: 'ev-spe', label: 'ev-spe' },
                { value: 'iv-total', label: 'iv-total' },
                { value: 'iv-hp', label: 'iv-hp' },
                { value: 'iv-atk', label: 'iv-atk' },
                { value: 'iv-def', label: 'iv-def' },
                { value: 'iv-asp', label: 'iv-asp' },
                { value: 'iv-dsp', label: 'iv-dsp' },
                { value: 'iv-spe', label: 'iv-spe' },
                { value: 'iv-perfect-count', label: 'iv-perfect-count' },
                { value: 'contest-cool', label: 'contest-cool' },
                { value: 'contest-beauty', label: 'contest-beauty' },
                { value: 'contest-cute', label: 'contest-cute' },
                { value: 'contest-clever', label: 'contest-clever' },
                { value: 'contest-tough', label: 'contest-tough' },
                { value: 'ribbon-count', label: 'ribbon-count' },

                { value: 'ball', label: 'ball' },
                { value: 'origin-game', label: 'origin-game' },
                { value: 'origin-trainer', label: 'origin-trainer' },
            ]}
            groups={[
                {
                    group: 'basics',
                    items: [
                        'level',
                        'species',
                        'gender',
                    ],
                },
                {
                    group: 'stats',
                    items: [
                        'stats-total',
                        'stats-hp',
                        'stats-atk',
                        'stats-def',
                        'stats-asp',
                        'stats-dsp',
                        'stats-spe',
                        'ev-total',
                        'ev-hp',
                        'ev-atk',
                        'ev-def',
                        'ev-asp',
                        'ev-dsp',
                        'ev-spe',
                        'iv-total',
                        'iv-hp',
                        'iv-atk',
                        'iv-def',
                        'iv-asp',
                        'iv-dsp',
                        'iv-spe',
                        'iv-perfect-count',
                        'contest-cool',
                        'contest-beauty',
                        'contest-cute',
                        'contest-clever',
                        'contest-tough',
                        'ribbon-count',
                    ],
                },
                {
                    group: 'origin',
                    items: [
                        'ball',
                        'origin-game',
                        'origin-trainer',
                    ],
                },
            ]}
            onChange={value => { }}
            // __vars={() => ({
            //     '--input-height': '25px',
            //     '--input-size': '25px',
            // })}
            // ml='auto'
            size={size}
        />
    </Group>;
};
