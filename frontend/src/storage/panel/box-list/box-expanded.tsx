import React from 'react';
import { usePkmIndex } from '../../../data/hooks/use-pkm-index';
import { BoxType, type PkmSaveDTO, type PkmVariantDTO } from '../../../data/sdk/model';
import { useStorageDeleteMainBox, useStorageGetInventoryItems } from '../../../data/sdk/storage/storage.gen';
import { Route } from '../../../routes/storage';
import { UIBoxExpanded, type UIBoxExpandedProps } from '../../../ui/storage/storage-panel/box-list/ui-box-expanded';
import { useSelectCallback } from '../../../util/use-select-callback';
import { StorageBoxEdit } from '../../box/storage-box-edit';
import { useStorageFilter } from '../../filters/hooks/use-storage-filters';
import { useFilteredBoxes } from '../hooks/use-filtered-boxes';
import { useCurrentStorage } from '../storage-panel-context';
import { getBoxTypeColor } from './utils/get-box-type-color';

export type BoxExpandedProps = Pick<UIBoxExpandedProps, 'id' | 'label' | 'selected' | 'onSelect'>;

export const BoxExpanded: React.FC<BoxExpandedProps> = ({ id, label, selected, onSelect }) => {
    const { getStorage } = useCurrentStorage();
    const saveId = Route.useSearch({ select: (search) => getStorage(search.storages)?.saveId ?? null });

    const boxDeleteMutation = useStorageDeleteMainBox();

    const boxesQuery = useFilteredBoxes(saveId);
    const boxes = boxesQuery.data?.data ?? [];
    const box = boxes.find(box => box.id === id);

    const canDelete = () => {
        if (saveId)
            return false;

        if (box?.type === BoxType.Inventory)
            return boxes.filter(box => box.type === BoxType.Inventory).length > 1;
        return boxes.filter(box => box.type !== BoxType.Inventory).length > 1;
    };

    const pkmsQuery = usePkmIndex(
        saveId,
        useSelectCallback(data => {
            if (!box)
                return;

            return Object.fromEntries(
                Object.entries(data.data.byBox[ box.idInt ] ?? {}).map(([ slot, pkm ]) => [ slot, !!pkm ])
            );
        }, [ box ]),
        { enabled: box?.type !== BoxType.Inventory }
    );

    const filterFn = useStorageFilter();

    const pkmsFilteredQuery = usePkmIndex(
        saveId,
        useSelectCallback(data => {
            if (!box)
                return;

            return Object.fromEntries(
                Object.entries<PkmVariantDTO[] | PkmSaveDTO>(data.data.byBox[ box.idInt ] ?? {}).map(([ slot, pkm ]) => [ slot, !!pkm && filterFn(pkm) ])
            );
        }, [ box, filterFn ]),
        { enabled: box?.type !== BoxType.Inventory }
    );

    const inventoryQuery = useStorageGetInventoryItems({ saveId }, {
        query: {
            select: useSelectCallback(data => Object.values(data.data)
                .filter(item => !box?.inventoryType || item.type === box?.inventoryType)
                .filter(item => item.boxId === box?.idInt)
                .map(() => true),
                [ box?.idInt, box?.inventoryType ]),
            enabled: box?.type === BoxType.Inventory,
        }
    });

    const inventoryFilteredQuery = useStorageGetInventoryItems({ saveId }, {
        query: {
            select: useSelectCallback(data => Object.values(data.data)
                .filter(item => !box?.inventoryType || item.type === box?.inventoryType)
                .filter(item => item.boxId === box?.idInt)
                .map(item => filterFn(item)),
                [ box?.idInt, box?.inventoryType, filterFn ]),
            enabled: box?.type === BoxType.Inventory,
        }
    });

    const boxItems = box?.type === BoxType.Inventory
        ? inventoryQuery.data
        : pkmsQuery.data as Record<number, boolean> | undefined;

    const boxFilteredItems = box?.type === BoxType.Inventory
        ? inventoryFilteredQuery.data
        : pkmsFilteredQuery.data as Record<number, boolean> | undefined;

    const slotsStates = box
        ? new Array(box.slotCount).fill(0).map((_, i) => !!boxItems?.[ i ])
        : [];

    const slotsFilteredStates = box
        ? new Array(box.slotCount).fill(0).map((_, i) => !!boxFilteredItems?.[ i ])
        : [];

    const editPanelContent = saveId
        ? undefined
        : <StorageBoxEdit boxId={id} />;

    return <UIBoxExpanded
        id={id}
        label={label}
        slotsStates={slotsStates}
        slotsFilteredStates={slotsFilteredStates}
        selected={selected}
        onSelect={onSelect}
        onDelete={canDelete()
            ? (() => boxDeleteMutation.mutateAsync({ boxId: id }))
            : undefined}
        editDropdown={editPanelContent}
        color={getBoxTypeColor(box?.type ?? BoxType.Box)}
    />;
};
