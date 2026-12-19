import { Box, Group, NumberFormatter, Text } from '@mantine/core';
import { CirclePileIcon } from 'lucide-react';
import type React from 'react';
import { useTranslate } from '../../../translate/i18n';
import { UISegmentedControl } from '../../form/select/ui-segmented-control';
import type { MoveQuantityValue } from '../../interaction/move/state/move-state';

export type UIStoragePanelFooterProps = {
    boxSize: number;
    pkmCount: number;
    pkmTotalCount: number;
    pkmFilteredTotalCount?: number;
    itemsQuantity?: MoveQuantityValue;
    onItemsQuantityChange?: (quantity: MoveQuantityValue) => void;
};

export const UIStoragePanelFooter: React.FC<UIStoragePanelFooterProps> = ({ boxSize, pkmCount, pkmTotalCount, pkmFilteredTotalCount = pkmTotalCount, itemsQuantity, onItemsQuantityChange }) => {
    const { t } = useTranslate();

    return <Text component="div" size='sm'>
        <Group justify='space-between'>
            <Group miw={100} gap='sm'>
                {itemsQuantity !== undefined && onItemsQuantityChange !== undefined && <>
                    <CirclePileIcon />

                    <UISegmentedControl
                        name='items-quantity'
                        controlLabel={t('action.select')}
                        value={String(itemsQuantity)}
                        data={[
                            { value: '1', label: '1' },
                            { value: '10', label: '10' },
                            { value: '100', label: '100' },
                        ]}
                        onChange={(value) => onItemsQuantityChange(Number(value) as MoveQuantityValue)}
                        color='violet'
                        size='xs'
                        styles={{
                            root: {
                                borderRadius: 0,
                            },
                            label: {
                                padding: '0px 6px',
                                lineHeight: 1,
                            },
                        }}
                    />
                </>}
            </Group>
            <Box>
                <NumberFormatter value={pkmCount} />/<NumberFormatter value={boxSize} />
            </Box>
            <Box miw={100} ta='right'>
                {t('total')} {pkmFilteredTotalCount !== pkmTotalCount && <>
                    <Box component={NumberFormatter} value={pkmFilteredTotalCount} c='teal' fw='bold' />/
                </>}<NumberFormatter value={pkmTotalCount} />
            </Box>
        </Group>
    </Text>;
};
