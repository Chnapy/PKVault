import { Grid, Progress } from '@mantine/core';
import React from 'react';
import { useTranslate } from '../../../../../translate/i18n';
import { statsConstants } from '../stats/utils/stats-constants';

export type UIDetailsContentMiscProps = {
    isEgg?: boolean;
    eggHatchCount: number;
    friendship: number;
    language: string | undefined;
    homeTracker?: number;
};

export const UIDetailsContentMisc: React.FC<UIDetailsContentMiscProps> = ({
    isEgg, eggHatchCount, friendship, language, homeTracker
}) => {
    const { t } = useTranslate();

    return <Grid>
        <Grid.Col span={4}>
            {isEgg ? t('details.hatch-count') : t('details.friendship')}
        </Grid.Col>
        <Grid.Col span={6} display='flex' align='center'>
            <Progress
                value={
                    (isEgg ? eggHatchCount : friendship)
                    / statsConstants.maxFriendship * 100
                }
                // color={color}
                animated={friendship >= statsConstants.maxFriendship}
                style={{ flexGrow: 1 }}
            />
        </Grid.Col>
        <Grid.Col span={2}>
            {isEgg ? eggHatchCount : friendship}
        </Grid.Col>

        <Grid.Col span={4}>
            {t('details.language')}
        </Grid.Col>
        <Grid.Col span={8}>
            {language || '-'}
        </Grid.Col>

        <Grid.Col span={4}>
            {t('details.home-tracker')}
        </Grid.Col>
        <Grid.Col span={8}>
            {homeTracker ?? '-'}
        </Grid.Col>
    </Grid>;
};
