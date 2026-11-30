import { Card, EmptyState, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { clsx } from 'clsx';
import { SearchIcon, SearchXIcon } from 'lucide-react';
import type React from 'react';
import { useTranslate } from '../../../translate/i18n';
import { UIButton } from '../../form/button/ui-button';
import { UITextInput } from '../../form/text-input/ui-text-input';
import { WithControlsIcons } from '../../interaction/controls/icons/with-controls-icons';
import { useControls } from '../../interaction/controls/use-controls';
import { getBackControl } from '../../interaction/focus-controls/common-controls/back-controls';
import { Focus } from '../../interaction/focus/provider/use-focus-context';
import { FocusScope } from '../../interaction/focus/scope/focus-scope';
import { usePanelControls } from '../../layout/hooks/use-panel-controls';
import { UISpriteSizeWrapper } from '../../sprite-img/ui-sprite-size-wrapper';
import classes from './ui-storage-atlas.module.css';

const scopeId = 'storage-atlas';

type UIStorageAtlasFilter = {
    id: string;
    label: string;
};

export type UIStorageAtlasBox = {
    id: string;
    name: string;
    count: number;
    slotCount: number;
    slots: { key: number; sprite?: React.ReactNode; dimmed?: boolean }[];
};

export type UIStorageAtlasProps = {
    storageName: string;
    search: string;
    onSearchChange: (search: string) => void;
    filters: UIStorageAtlasFilter[];
    filter: string;
    onFilterChange: (filter: string) => void;
    /** Number of results, absent when nothing is searched nor filtered. */
    matchCount?: number;
    loading?: boolean;
    spriteSize: number;
    boxes: UIStorageAtlasBox[];
    onOpenBox: (id: string) => void;
    onClose: () => void;
};

export const UIStorageAtlas: React.FC<UIStorageAtlasProps> = ({
    storageName, search, onSearchChange, filters, filter, onFilterChange, matchCount, loading, spriteSize, boxes, onOpenBox, onClose,
}) => {
    const { t } = useTranslate();

    const { panelProps, nodeId, childScopeId, controlIcons } = usePanelControls(scopeId);

    const isInScope = Focus.useIsInScopeStack(scopeId);

    // back closes the atlas, as long as focus is inside it
    useControls(`${scopeId}_close`, false, 1, [
        isInScope && getBackControl({
            label: t('storage.atlas.close'),
            action: onClose,
        }),
    ], { enabled: isInScope });

    return <WithControlsIcons placement='in' icons={controlIcons('open')}
        {...panelProps}
        className={clsx(classes.uiStorageAtlas, panelProps.className)}
    >
        <FocusScope id={childScopeId} parentNodeId={nodeId}>
            <Card withBorder h='100%'>
                <Stack h='100%' gap='md'>
                    <Group justify='space-between' wrap='nowrap'>
                        <Title order={3}>{t('storage.atlas.title')} · {storageName}</Title>
                        {loading
                            ? <Loader size='sm' />
                            : <Text c='dimmed' role='status'>
                                {matchCount !== undefined && t('storage.atlas.matches', { amount: matchCount })}
                            </Text>}
                    </Group>

                    <UITextInput
                        name='atlas-search'
                        aria-label={t('storage.atlas.search')}
                        placeholder={t('storage.atlas.search')}
                        leftSection={<SearchIcon />}
                        value={search}
                        onChange={event => onSearchChange(event.currentTarget.value)}
                        style={{ flexShrink: 0 }}
                    />

                    <Group gap='md'>
                        {filters.map(item => <UIButton
                            key={item.id}
                            name={`atlas-filter-${item.id}`}
                            controlLabel={item.label}
                            aria-pressed={item.id === filter}
                            variant={item.id === filter ? 'white' : 'default'}
                            radius='xl'
                            onClick={() => onFilterChange(item.id)}
                        >
                            {item.label}
                        </UIButton>)}
                    </Group>

                    {boxes.length === 0 && !loading
                        ? <EmptyState icon={<SearchXIcon />} title={t('storage.atlas.no-match')} />
                        : <UISpriteSizeWrapper
                            component='div'
                            speciesSize={spriteSize}
                            className={classes.grid}
                        >
                            {boxes.map(box => <UIButton
                                key={box.id}
                                name={`atlas-box-${box.id}`}
                                controlLabel={box.name}
                                onClick={() => onOpenBox(box.id)}
                                variant='default'
                                radius='lg'
                                w='100%'
                                h='auto'
                                p='md'
                                styles={{
                                    label: { display: 'block', width: '100%', height: 'auto' },
                                }}
                            >
                                <Stack gap='sm'>
                                    <Group justify='space-between' wrap='nowrap'>
                                        <Text component='span' fw={600} truncate>{box.name}</Text>
                                        <Text component='span' size='xs' c='dimmed'>{box.count}/{box.slotCount}</Text>
                                    </Group>
                                    <div className={classes.boxSlots}>
                                        {box.slots.map(slot => <span key={slot.key} className={classes.slot} data-dimmed={slot.dimmed || undefined}>
                                            {slot.sprite}
                                        </span>)}
                                    </div>
                                </Stack>
                            </UIButton>)}
                        </UISpriteSizeWrapper>}
                </Stack>
            </Card>
        </FocusScope>
    </WithControlsIcons>;
};
