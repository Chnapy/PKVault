import { Box, Card, Group, Stack, Text, Tooltip } from '@mantine/core';
import { clsx } from 'clsx';
import { Columns2Icon } from 'lucide-react';
import type React from 'react';
import { UIActionIcon } from '../../form/button/ui-action-icon';
import { UIButton } from '../../form/button/ui-button';
import { WithControlsIcons } from '../../interaction/controls/icons/with-controls-icons';
import { FocusScope } from '../../interaction/focus/scope/focus-scope';
import { usePanelControls } from '../../layout/hooks/use-panel-controls';
import { UIPokedexIcons } from '../../pokedex/icons/ui-pokedex-icons';
import classes from './ui-storage-rail.module.css';

export type UIStorageRailItem = {
    id: string;
    label: string;
    description?: string;
    imgSrc: string;
    hasDuplicates?: boolean;
    isMain?: boolean;
    isDestination?: boolean;
    disabled?: boolean;
    destinationDisabled?: boolean;
};

export type UIStorageRailProps = {
    title: string;
    destinationLabel: string;
    items: UIStorageRailItem[];
    footer?: React.ReactNode;
    tray?: React.ReactNode;
    /** While moving, any rail item opens as destination and clicks keep the move. */
    moving?: boolean;
    /** Pointer released over an item, which may end a mouse drag. */
    onPointerDrop?: (id: string) => void;
    onSelect: (id: string) => void;
    onSelectDestination: (id: string) => void;
};

export const UIStorageRail: React.FC<UIStorageRailProps> = ({ title, destinationLabel, items, footer, tray, moving, onPointerDrop, onSelect, onSelectDestination }) => {
    const { panelProps, nodeId, childScopeId, controlIcons } = usePanelControls('storage-rail');

    return <WithControlsIcons placement='in' icons={controlIcons('open')}
        {...panelProps}
        className={clsx(classes.uiStorageRail, panelProps.className)}
    >
        <FocusScope id={childScopeId} parentNodeId={nodeId}>
            <Card withBorder h='100%' p='sm' component='nav' aria-label={title}>
                <Stack h='100%' gap='sm'>
                    <Text size='sm' c='dimmed' px='sm'>{title}</Text>

                    <Stack gap='sm' className={classes.list} justify='flex-start' data-keep-move>
                        {items.map(item => <Group
                            key={item.id}
                            className={classes.item}
                            data-main={item.isMain || undefined}
                            data-destination={item.isDestination || undefined}
                            data-moving={moving || undefined}
                            onPointerUp={() => onPointerDrop?.(item.id)}
                            gap={0}
                            wrap='nowrap'
                            pr='sm'
                            style={{ flexShrink: 0 }}
                        >
                            <Box flex={1} miw={0}>
                                <UIButton
                                    name={`rail-storage-${item.id}`}
                                    controlLabel={item.label}
                                    onClick={() => onSelect(item.id)}
                                    disabled={item.disabled}
                                    aria-current={item.isMain || undefined}
                                    variant='transparent'
                                    c='var(--mantine-color-text)'
                                    w='100%'
                                    h='auto'
                                    mih={52}
                                    px='sm'
                                    py='sm'
                                    lh={1.3}
                                    justify='flex-start'
                                    leftSection={<img src={item.imgSrc} alt='' height={24} width={24} />}
                                    rightSection={item.hasDuplicates && <UIPokedexIcons.Duplicate />}
                                    styles={{
                                        label: { display: 'block', textAlign: 'left', minWidth: 0, height: 'auto' },
                                    }}
                                >
                                    <Text component='div' fw={600} truncate>{item.label}</Text>
                                    {item.description && <Text component='div' size='xs' c='dimmed' truncate>{item.description}</Text>}
                                </UIButton>
                            </Box>

                            <Tooltip label={destinationLabel} position='right'>
                                <UIActionIcon
                                    name={`rail-destination-${item.id}`}
                                    controlLabel={destinationLabel}
                                    aria-label={`${destinationLabel}: ${item.label}`}
                                    aria-pressed={!!item.isDestination}
                                    onClick={() => onSelectDestination(item.id)}
                                    disabled={item.destinationDisabled}
                                    variant={item.isDestination ? 'filled' : 'subtle'}
                                >
                                    <Columns2Icon />
                                </UIActionIcon>
                            </Tooltip>
                        </Group>)}
                    </Stack>

                    {tray}

                    {footer}
                </Stack>
            </Card>
        </FocusScope>
    </WithControlsIcons>;
};
