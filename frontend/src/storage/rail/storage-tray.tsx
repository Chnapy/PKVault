import type React from 'react';
import { usePkmIndex } from '../../data/hooks/use-pkm-index';
import { Gender } from '../../data/sdk/model';
import { SpeciesImg } from '../../img/species-img';
import { useDragUtils } from '../../ui/interaction/move/hooks/use-drag-utils';
import { useMoveContext } from '../../ui/interaction/move/context/use-move-context';
import { useStorageMode } from '../../ui/inventory/context/storage-mode-context';
import { UIStorageTray } from '../../ui/storage/storage-tray/ui-storage-tray';
import { filterIsDefined } from '../../util/filter-is-defined';
import type { MoveContainerValue, MoveParams } from '../move/move-container-fns';

export const StorageTray: React.FC = () => {
    const { useMoveStore, getContainerValue } = useMoveContext<MoveContainerValue, MoveParams>();
    const { stopDrag } = useDragUtils();

    const source = useMoveStore(({ state }) => state.status === 'idle' ? undefined : state.source);

    const container = source && getContainerValue(source.containerId);
    const ids = source ? [ ...source.ids ] : [];

    // in inventory mode what moves is an item, even from a pokemon slot: only the count is shown
    const isInventoryMode = useStorageMode().state === 'inventory';
    const isPkm = !isInventoryMode && (container?.type === 'main-item' || container?.type === 'save-item');
    const saveId = container && 'saveId' in container ? container.saveId ?? null : null;

    const pkmIndexQuery = usePkmIndex(saveId);

    const pkms = isPkm
        ? ids.map(id => pkmIndexQuery.data?.data.byId[ id ]).filter(filterIsDefined)
        : [];

    return <UIStorageTray
        count={ids.length}
        attached={!!(source?.params as MoveParams | undefined)?.attached}
        sprites={pkms.length > 0 && pkms.map(pkm => <SpeciesImg
            key={pkm.id}
            species={pkm.species}
            context={pkm.context}
            form={pkm.form}
            isFemale={pkm.gender === Gender.Female}
            isShiny={pkm.isShiny}
            isEgg={pkm.isEgg}
            isShadow={pkm.isShadow}
        />)}
        onCancel={() => stopDrag(undefined)}
    />;
};
