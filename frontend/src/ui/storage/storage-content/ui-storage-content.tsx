import { Box, Grid, Splitter, Stack, useMatches } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import type React from 'react';
import { WithControlsIcons } from '../../interaction/controls/icons/with-controls-icons';
import { FocusScope } from '../../interaction/focus/scope/focus-scope';
import { useStorageMode } from '../../inventory/context/storage-mode-context';
import { usePanelControls } from '../../layout/hooks/use-panel-controls';
import { useSpriteSizeLocalStorage } from '../../local-storage/use-storage-size-local-storage';
import { UISpriteSizeWrapper, type UISpriteSizeWrapperProps } from '../../sprite-img/ui-sprite-size-wrapper';
import { CurrentPanelProvider } from './context/ui-current-panel-provider';
import { PanelProvider } from './context/ui-panel-context';

type UIStorageContentProps = {
    id?: string;
    left: React.ReactNode;
    right: React.ReactNode;
    middle: React.ReactNode;
    bottom: React.ReactNode;
};

export const UIStorageContent: React.FC<UIStorageContentProps> = ({ id, left, right, middle, bottom }) => {

    const { panelProps, nodeId, childScopeId, controlIcons } = usePanelControls('storage-content');

    const storageMode = useStorageMode().state;

    const [ speciesSizeRaw ] = useSpriteSizeLocalStorage('storage-sprite-size');

    const viewport = useViewportSize();

    // dynamic speciesSize for given viewport
    const getViewportSpeciesSize = () => {
        const containerWidth = viewport.width / 2 - 42.2;
        const nbrItemsPerLine = 6;
        const gapPx = 4;
        const gapPerItem = gapPx * (nbrItemsPerLine - 1) / nbrItemsPerLine;
        const itemWidth = containerWidth / nbrItemsPerLine - gapPerItem;
        const spriteInitialWidth = 96;

        return itemWidth / spriteInitialWidth;
    };

    let speciesSize = useMatches({
        base: 0.5,
        xs: 0.75,
        sm: getViewportSpeciesSize(),
        // md: 0.75,
        lg: speciesSizeRaw,
    });

    // specific logic for SteamDeck
    // includes height in speciesSize compute
    // since SteamDeck real height can be reduced to 718px
    const baseHeight = 768;
    const scrollHeight = 519;
    const baseWidth = 1266;
    if (window.innerWidth > baseWidth && window.innerHeight < baseHeight) {
        const heightDiff = baseHeight - window.innerHeight;
        const heightSpeciesSize = (scrollHeight - heightDiff) / scrollHeight;
        if (heightSpeciesSize < speciesSize)
            speciesSize = heightSpeciesSize;
    }

    const itemSize: UISpriteSizeWrapperProps[ 'itemSize' ] = storageMode === 'inventory'
        ? speciesSize * 2
        : undefined;

    const getResponsiveContent = useMatches({
        base: () =>
            <UISpriteSizeWrapper
                speciesSize={speciesSize}
                itemSize={itemSize}
                component={Grid}
                id={id}
                w='100%'
                bdrs='md'
                {...panelProps}
                styles={{
                    inner: {
                        height: '100%',
                        flexWrap: 'nowrap',
                    }
                }}
            >
                <Splitter orientation='vertical' w='100%' lineSize={'var(--mantine-spacing-sm)'} styles={{ thumb: { width: 200 } }}>
                    <Splitter.Pane defaultSize={40} min='20px' collapsible>
                        <PanelProvider value='left'>
                            {left}
                        </PanelProvider>
                    </Splitter.Pane>
                    <Splitter.Pane defaultSize={40} min='20px' collapsible>
                        <PanelProvider value='right'>
                            {right}
                        </PanelProvider>
                    </Splitter.Pane>
                    <Splitter.Pane defaultSize='2rem' min='2rem'>
                        {bottom}
                    </Splitter.Pane>
                </Splitter>
            </UISpriteSizeWrapper>,
        sm: () => <Stack
            w='100%'
            bdrs='md'
            gap={0}
            {...panelProps}
        >
            <UISpriteSizeWrapper
                speciesSize={speciesSize}
                itemSize={itemSize}
                component={Grid}
                id={id}
                w='100%'
                styles={{
                    root: {
                        flexGrow: 1,
                        zIndex: 1,
                        overflow: 'hidden',
                    },
                    inner: {
                        height: '100%',
                        flexWrap: 'nowrap',
                    }
                }}
            >
                <Grid.Col span={6}>
                    <PanelProvider value='left'>
                        {left}
                    </PanelProvider>
                </Grid.Col>

                <Box w='calc(var(--grid-column-gap) * 2)' py='md' mx='calc(var(--grid-column-gap) * -1)'>
                    {middle}
                </Box>

                <Grid.Col span={6}>
                    <PanelProvider value='right'>
                        {right}
                    </PanelProvider>
                </Grid.Col>
            </UISpriteSizeWrapper>

            {bottom}
        </Stack>,
    });

    return (
        <WithControlsIcons placement='out' icons={controlIcons('open')}
            mah='100%'
            mih={0}
            display='flex'
            style={{ flexGrow: 1, }}
        >
            <FocusScope id={childScopeId} parentNodeId={nodeId}>
                <CurrentPanelProvider initialValue='left'>
                    {getResponsiveContent()}
                </CurrentPanelProvider>
            </FocusScope>
        </WithControlsIcons>
    );
};
