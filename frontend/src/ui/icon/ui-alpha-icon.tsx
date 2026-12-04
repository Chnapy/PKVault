import type React from 'react';
import { iconResources } from './resources/icon-resources';
import { UIIcon, type UIIconProps } from './ui-icon';

export const UIAlphaIcon: React.FC<Omit<UIIconProps, 'src' | 'alt'> & {
    gameHasAlpha?: boolean;
}> = ({ gameHasAlpha, ...rest }) => {
    return <UIIcon
        src={iconResources.pkhex.alpha}
        alt='alpha'
        {...rest}
        style={{
            ...rest.style,
            filter: gameHasAlpha ? undefined : 'grayscale(1)',
        }}
    />;
};
