import type React from 'react';
import { useStaticData } from '../../../hooks/use-static-data';
import { UIRibbon, type UIRibbonProps } from '../../../ui/storage/storage-details/content/cosmetic/ui-ribbon';

type RibbonProps = Omit<UIRibbonProps, 'spriteKey'> & {
    name: string;
    count: number;
};

export const Ribbon: React.FC<RibbonProps> = ({ name, count, ...rest }) => {
    const staticData = useStaticData();

    const ribbon = staticData.ribbons[ name ];
    const spriteKey = ribbon?.sprites[ count ];
    if (!spriteKey)
        return null;

    return <UIRibbon
        spriteKey={spriteKey}
        name={ribbon.name}
        count={count}
        {...rest}
    />;
};
