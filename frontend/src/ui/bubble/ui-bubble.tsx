import { Box, type BoxComponentProps } from '@mantine/core';
import type React from 'react';

export const UIBubble: React.FC<BoxComponentProps> = (props) => <Box
    bdrs={99}
    w={props.h}
    h={props.w}
    {...props}
/>;
