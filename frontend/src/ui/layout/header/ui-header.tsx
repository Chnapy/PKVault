import { Badge, Group, Stack, Title, useMatches, type MantineSpacing } from '@mantine/core';
import { clsx } from 'clsx';
import React from 'react';
import { WithControlsIcons } from '../../interaction/controls/icons/with-controls-icons';
import { FocusScope } from '../../interaction/focus/scope/focus-scope';
import { CurrentPanelProvider } from '../../storage/storage-content/context/ui-current-panel-provider';
import { PanelProvider } from '../../storage/storage-content/context/ui-panel-context';
import { usePanelControls } from '../hooks/use-panel-controls';
import { UIToggleColorScheme } from './sub-header/ui-toggle-color-scheme';
import classes from './ui-header.module.css';

export const UIHeader: React.FC<{
    left: React.ReactNode;
    right?: React.ReactNode;
    sub?: React.ReactNode;
    demoMode?: boolean;
}> = ({ left, right, sub, demoMode }) => {

    const { panelProps, nodeId, childScopeId, controlIcons } = usePanelControls('header');

    const gap = useMatches<MantineSpacing>({
        base: 'sm',
        sm: 'md'
    });

    return (
        <WithControlsIcons placement='in' icons={controlIcons('open')}
            data-mantine-color-scheme="dark"
            c='white'
            {...panelProps}
            className={clsx(classes.uiHeader, panelProps.className)}
        >
            <CurrentPanelProvider value={'header'}>
                <PanelProvider value='header'>
                    <FocusScope id={childScopeId} parentNodeId={nodeId}>
                        <Group className={classes.bar} gap={0} wrap='nowrap' align='center'>
                        <Group className={classes.brand} gap='sm' wrap='nowrap'>
                            <img
                                src="/logo.svg"
                                alt=""
                                className={classes.logo}
                            />

                            <div className={classes.logoDetails}>
                                <Title order={3} lh={1}>
                                    Iris Vault
                                </Title>
                                {demoMode && <Badge size='xs' mt={4}>DEMO</Badge>}
                            </div>
                        </Group>

                        <Stack className={classes.main} gap={0} maw='100%'>
                            <Group className={classes.firstLine} gap={gap} wrap='wrap' pr='sm'>
                                {left}

                                <Group className={classes.right} gap={gap} wrap='wrap' ml='auto'>
                                    {right}

                                    <UIToggleColorScheme />
                                </Group>
                            </Group>

                            {sub && <Group
                                className={classes.secondLine}
                                c='inherit'
                                miw={0}
                                align='flex-start'
                                wrap='wrap'
                                gap='sm'
                            >
                                {sub}
                            </Group>}
                        </Stack>
                        </Group>
                    </FocusScope>
                </PanelProvider>
            </CurrentPanelProvider>
        </WithControlsIcons>
    );
};
