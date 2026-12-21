import { Box, Tooltip, type BoxComponentProps, type PolymorphicComponentProps } from '@mantine/core';
import type React from 'react';

export type UIRibbonProps = Omit<PolymorphicComponentProps<'img', BoxComponentProps>, 'component' | 'src'> & {
    spriteKey: string;
    name: string;
    count: number;
};

export const UIRibbon: React.FC<UIRibbonProps> = ({ spriteKey, name, count, ...rest }) => {
    return <Tooltip label={name + (count > 1 ? ` (${count})` : '')}>
        <Box
            component='img'
            mah={30}
            src={`/imgs/ribbons/${spriteKey}.png`}
            {...rest}
        />
    </Tooltip>;
};
