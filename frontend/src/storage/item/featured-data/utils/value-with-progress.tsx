import { Group, NumberFormatter, Progress, type DefaultMantineColor } from '@mantine/core';
import type React from 'react';

export const ValueWithProgress: React.FC<{
    value: number;
    color?: DefaultMantineColor;
    maxValue?: number;
    children?: React.ReactNode;
}> = ({ value, color = 'primary', maxValue, children }) => {
    const progressValue = maxValue ? value / maxValue * 100 : undefined;

    return <Group gap='sm'>
        {children ?? <span>
            <NumberFormatter value={value} />
        </span>}
        {progressValue !== undefined && <Progress
            color={color}
            orientation='vertical'
            value={progressValue}
            size={4}
            h='1em'
            animated={progressValue >= 100}
        />}
    </Group>;
};
