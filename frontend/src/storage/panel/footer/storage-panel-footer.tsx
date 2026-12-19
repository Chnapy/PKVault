import React from 'react';
import { usePkmIndex } from '../../../data/hooks/use-pkm-index';
import type { PkmSaveDTO, PkmVariantDTO } from '../../../data/sdk/model';
import { useMoveContext } from '../../../ui/interaction/move/context/use-move-context';
import type { MoveQuantityValue } from '../../../ui/interaction/move/state/move-state';
import { useStorageMode } from '../../../ui/inventory/context/storage-mode-context';
import { UIStoragePanelFooter } from '../../../ui/storage/storage-panel/ui-storage-panel-footer';
import { useStorageFilter } from '../../filters/hooks/use-storage-filters';
import { useCurrentStorageWithFallback } from '../hooks/use-current-storage-with-fallback';

export const StoragePanelFooter: React.FC<{ isInventory?: boolean }> = ({ isInventory }) => {
    const storage = useCurrentStorageWithFallback();
    const { saveId = null, boxId, box } = storage.data ?? {};

    const storageMode = useStorageMode().state;
    const isInventoryMode = storageMode === 'inventory' && isInventory;

    const { useMoveStore } = useMoveContext();
    const itemsQuantity = useMoveStore(s => isInventoryMode ? s.state.quantity : undefined);
    const onItemsQuantityChange = isInventoryMode
        ? (quantity: MoveQuantityValue) => useMoveStore.getState().dispatch({
            type: 'UPDATE_QUANTITY',
            quantity,
        })
        : undefined;

    // console.log('render box list ' + saveId);

    const pkmCountQuery = usePkmIndex(
        saveId,
        data => Object.keys(data.data.byBox[ boxId ?? -1 ] ?? {}).length,
    );

    const pkmTotalCountQuery = usePkmIndex(
        saveId,
        data => Object.values<Record<number, unknown>>(data.data.byBox).reduce<number>((acc, box) => acc + Object.keys(box).length, 0),
    );

    const filterFn = useStorageFilter();

    const pkmFilteredTotalCountQuery = usePkmIndex(
        saveId,
        data => Object.values<Record<number, PkmVariantDTO[] | PkmSaveDTO>>(data.data.byBox).reduce<number>((acc, box) => acc + Object.values(box)
            .filter(filterFn)
            .length, 0),
    );

    return <UIStoragePanelFooter
        boxSize={box?.slotCount ?? 0}
        pkmCount={pkmCountQuery.data ?? 0}
        pkmTotalCount={pkmTotalCountQuery.data ?? 0}
        pkmFilteredTotalCount={pkmFilteredTotalCountQuery.data}
        itemsQuantity={itemsQuantity}
        onItemsQuantityChange={onItemsQuantityChange}
    />;
};
