import { Badge, Divider, Group, ThemeIcon } from '@mantine/core';
import { ListIcon } from 'lucide-react';
import type React from 'react';
import { UIPokedexIcons } from '../../icons/ui-pokedex-icons';

type UIPokedexMainSectionHeaderProps = {
    generation: string;
    regions: string[];
    games: React.ReactNode;
    seenCount: number;
    caughtCount: number;
    ownedCount: number;
    shinyCount: number;
    totalCount: number;
};

export const UIPokedexMainSectionHeader: React.FC<UIPokedexMainSectionHeaderProps> = ({
    generation, regions, games, seenCount, caughtCount, ownedCount, shinyCount, totalCount
}) => {
    const renderCount = (icon: React.ReactNode, count: number) => <Badge variant='default' leftSection={icon} fz='md' px='sm'>
        {count}
    </Badge>;

    // wraps the counters under the title on narrow widths instead of clipping them
    return <Group justify='space-between' py='sm' wrap='wrap' style={{ rowGap: 'var(--mantine-spacing-md)' }}>
        <Group wrap='nowrap' style={{ whiteSpace: 'nowrap', overflow: 'hidden', flex: '1 1 auto', minWidth: 0 }}>
            {generation}
            {regions.map(region => <Badge key={region} variant='default' visibleFrom='sm'>{region}</Badge>)}
            <Divider orientation='vertical' />
            {games}
        </Group>

        <Group pr='md' gap='sm' wrap='wrap' ml='auto'>
            {renderCount(<UIPokedexIcons.Seen size='sm' />, seenCount)}
            {renderCount(<UIPokedexIcons.Caught size='sm' />, caughtCount)}
            {renderCount(<UIPokedexIcons.Owned size='sm' />, ownedCount)}
            {renderCount(<UIPokedexIcons.Shiny size='sm' />, shinyCount)}
            <Divider orientation='vertical' />
            {renderCount(<ThemeIcon variant='transparent' size='sm'>
                <ListIcon />
            </ThemeIcon>, totalCount)}
        </Group>
    </Group>;
};
