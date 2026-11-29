import { Box, Grid, Splitter, useMatches } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import React from 'react';
import { WithControlsIcons } from '../../interaction/controls/icons/with-controls-icons';
import { FocusScope } from '../../interaction/focus/scope/focus-scope';
import { useStorageMode } from '../../inventory/context/storage-mode-context';
import { usePanelControls } from '../../layout/hooks/use-panel-controls';
import { useSpriteSizeLocalStorage } from '../../local-storage/use-storage-size-local-storage';
import { UISpriteSizeWrapper, type UISpriteSizeWrapperProps } from '../../sprite-img/ui-sprite-size-wrapper';
import { detailsDockContext } from '../storage-details-dock/details-dock-context';
import { UIStorageDetailsDock } from '../storage-details-dock/ui-storage-details-dock';
import { CurrentPanelProvider } from './context/ui-current-panel-provider';
import { PanelProvider } from './context/ui-panel-context';

type UIStorageContentProps = {
    id?: string;
    rail?: React.ReactNode;
    left: React.ReactNode;
    /** When absent, the left panel takes the whole width. */
    right?: React.ReactNode;
    middle?: React.ReactNode;
    /** Shows pokemon details in a fixed column instead of a popover. */
    dockDetails?: boolean;
};

export const UIStorageContent: React.FC<UIStorageContentProps> = ({ id, rail, left, right, middle, dockDetails }) => {
    const [ dockTarget, setDockTarget ] = React.useState<HTMLDivElement | null>(null);

    const hasRight = !!right;
    const hasRail = !!rail;

    const { panelProps, nodeId, childScopeId, controlIcons } = usePanelControls('storage-content');

    const storageMode = useStorageMode().state;

    const [ speciesSizeRaw ] = useSpriteSizeLocalStorage('storage-sprite-size');

    const viewport = useViewportSize();

    // dynamic speciesSize for given viewport
    const getViewportSpeciesSize = () => {
        if (!hasRight) {
            // single box: fill the available space, limited by width (6 columns) and height (5 rows)
            const widthFit = (viewport.width - (dockDetails ? 640 : 300)) / 6 / 96;
            const heightFit = (viewport.height - 290) / 5 / 96;

            return Math.max(0.5, Math.min(widthFit, heightFit, 1.75));
        }

        const containerWidth = viewport.width / 2 - 42.2;
        const nbrItemsPerLine = 6;
        const gapPx = 4;
        const gapPerItem = gapPx * (nbrItemsPerLine - 1) / nbrItemsPerLine;
        const itemWidth = containerWidth / nbrItemsPerLine - gapPerItem;
        const spriteInitialWidth = 96;

        return itemWidth / spriteInitialWidth;
    };

    // two panels beside the rail have less room: shrink sprites so both boxes keep their 6 columns
    const twoPanelsRailRatio = hasRail
        ? Math.min(1, ((viewport.width - 260) / 2 - 64) / 6 / 96)
        : 1;

    const speciesSize = useMatches({
        base: 0.5,
        xs: 0.75,
        sm: hasRight && hasRail ? twoPanelsRailRatio : getViewportSpeciesSize(),
        // md: 0.75,
        lg: hasRight ? speciesSizeRaw * twoPanelsRailRatio : getViewportSpeciesSize() * speciesSizeRaw,
    });

    const itemSize: UISpriteSizeWrapperProps[ 'itemSize' ] = storageMode === 'inventory'
        ? speciesSize * 2
        : undefined;

    const getResponsiveContent = useMatches({
        base: () => <Splitter orientation='vertical' w='100%' lineSize={'var(--mantine-spacing-sm)'} styles={{ thumb: { width: 200 } }}>
            <Splitter.Pane defaultSize={50} min='20px' collapsible>
                <PanelProvider value='left'>
                    {left}
                </PanelProvider>
            </Splitter.Pane>
            <Splitter.Pane defaultSize={50} min='20px' collapsible>
                <PanelProvider value='right'>
                    {right}
                </PanelProvider>
            </Splitter.Pane>
        </Splitter>,
        sm: () => <>
            {rail && <Box mih={0} pl='calc(var(--grid-column-gap) / 2)' py='calc(var(--grid-row-gap) / 2)'>
                {rail}
            </Box>}

            <Grid.Col span='auto' miw={0}>
                <PanelProvider value='left'>
                    {left}
                </PanelProvider>
            </Grid.Col>

            {dockDetails && <Box mih={0} pr='calc(var(--grid-column-gap) / 2)' py='calc(var(--grid-row-gap) / 2)'>
                <UIStorageDetailsDock targetRef={setDockTarget} />
            </Box>}

            {hasRight && <>
                <Box w='calc(var(--grid-column-gap) * 2)' py='md' mx='calc(var(--grid-column-gap) * -1)'>
                    {middle}
                </Box>

                <Grid.Col span='auto' miw={0}>
                    <PanelProvider value='right'>
                        {right}
                    </PanelProvider>
                </Grid.Col>
            </>}
        </>,
    });

    return (
        <WithControlsIcons placement='out' icons={controlIcons('open')}
            mah='100%'
            mih={0}
            display='flex'
            style={{ flexGrow: 1, }}
        >
            <FocusScope id={childScopeId} parentNodeId={nodeId}>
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
                    <CurrentPanelProvider initialValue='left' value={hasRight ? undefined : 'left'}>
                        <detailsDockContext.Provider value={dockDetails ? dockTarget : undefined}>
                            {getResponsiveContent()}
                        </detailsDockContext.Provider>
                    </CurrentPanelProvider>
                </UISpriteSizeWrapper>
            </FocusScope>
        </WithControlsIcons>
    );
};
