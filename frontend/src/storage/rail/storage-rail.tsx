import { useLocalStorage } from '@mantine/hooks';
import { GamepadIcon } from 'lucide-react';
import type React from 'react';
import type { SaveInfosDTO } from '../../data/sdk/model';
import { useSaveInfosGetAll } from '../../data/sdk/save-infos/save-infos.gen';
import { useStaticData } from '../../hooks/use-static-data';
import { getGameInfos } from '../../pokedex/details/util/get-game-infos';
import { Route } from '../../routes/storage';
import { useTranslate } from '../../translate/i18n';
import { UIButton } from '../../ui/form/button/ui-button';
import { useMoveContext } from '../../ui/interaction/move/context/use-move-context';
import { UIStorageRail, type UIStorageRailItem } from '../../ui/storage/storage-rail/ui-storage-rail';
import { filterIsDefined } from '../../util/filter-is-defined';
import { useFilteredBoxes } from '../panel/hooks/use-filtered-boxes';
import { AtlasToggleButton } from '../atlas/atlas-toggle-button';
import { useCurrentStorage } from '../panel/storage-panel-context';
import { StorageTray } from './storage-tray';
import { savesSortDefault, savesSortFns, savesSortKey, type SavesSort } from '../panel/game-list/utils/saves-sort';

const irisVaultStorageId = 'irisvault';

const toSaveId = (id: string) => id === irisVaultStorageId ? null : Number(id);

export const StorageRail: React.FC = () => {
    const { t } = useTranslate();

    const staticData = useStaticData();
    const navigate = Route.useNavigate();

    const mainStorage = useCurrentStorage('left');
    const destinationStorage = useCurrentStorage('right');

    const mainSaveId = Route.useSearch({ select: search => mainStorage.getStorage(search.storages)?.saveId });
    const destinationSaveId = Route.useSearch({ select: search => destinationStorage.getStorage(search.storages)?.saveId });

    const { useMoveStore, positionsRef } = useMoveContext();
    const moving = useMoveStore(s => s.state.status === 'dragging');

    const saveInfosQuery = useSaveInfosGetAll();
    const irisVaultBoxesQuery = useFilteredBoxes(null);

    const [ savesSort ] = useLocalStorage<SavesSort>({
        key: savesSortKey,
        defaultValue: savesSortDefault,
    });

    // Iris Vault can be shown twice only if it has two boxes to display
    const irisVaultHasSingleBox = irisVaultBoxesQuery.isPending || irisVaultBoxesQuery.data?.data.length === 1;

    const saves: SaveInfosDTO[] = Object.values(saveInfosQuery.data?.data ?? {})
        .filter(filterIsDefined)
        .sort(savesSortFns[ savesSort ]);

    const getState = (saveId: number | null) => ({
        isMain: mainSaveId === saveId,
        isDestination: destinationSaveId === saveId,
    });

    const items: UIStorageRailItem[] = [
        {
            id: irisVaultStorageId,
            label: 'Iris Vault',
            imgSrc: '/logo.svg',
            ...getState(null),
            disabled: mainSaveId !== null && destinationSaveId === null && irisVaultHasSingleBox,
            destinationDisabled: mainSaveId === null && irisVaultHasSingleBox,
        },
        ...saves.map(({ id, displayedVersion, duplicates, trainerName }): UIStorageRailItem => ({
            id: id.toString(),
            label: staticData.versions[ displayedVersion ]?.name ?? '',
            description: trainerName,
            imgSrc: getGameInfos(displayedVersion).img,
            hasDuplicates: duplicates.length > 0,
            ...getState(id),
        })),
    ];

    const canBeDestination = (saveId: number | null) => !(saveId === null && mainSaveId === null && irisVaultHasSingleBox);

    const openDestination = (id: string) => navigate({
        search: search => ({
            ...search,
            atlas: undefined,
            storages: destinationStorage.setStorage(search.storages, { saveId: toSaveId(id) }),
        }),
    });

    return <UIStorageRail
        moving={moving}
        tray={<StorageTray />}
        onPointerDrop={id => {
            const { state, dispatch } = useMoveStore.getState();
            if (state.status !== 'dragging' || state.trigger !== 'drag')
                return;

            // the dragged sprite now follows the pointer until a slot is clicked
            positionsRef.current.drag = [ ...positionsRef.current.pointer ];
            positionsRef.current.pointerInitial = [ ...positionsRef.current.pointer ];
            dispatch({ type: 'HOLD' });

            if (canBeDestination(toSaveId(id)))
                openDestination(id);
        }}
        title={t('storage.games.title')}
        destinationLabel={t('storage.rail.open-destination')}
        items={items}
        onSelect={id => {
            // changing the main storage would hide what is being moved
            if (moving) {
                if (canBeDestination(toSaveId(id)))
                    openDestination(id);
                return;
            }

            navigate({
                search: search => ({
                    ...search,
                    storages: mainStorage.setStorage(search.storages, { saveId: toSaveId(id) }),
                }),
            });
        }}
        onSelectDestination={openDestination}
        footer={<>
            <AtlasToggleButton />

            <UIButton
                name='rail-manage-saves'
                controlLabel={t('header.saves')}
                onClick={() => navigate({ to: '/saves' })}
                leftSection={<GamepadIcon />}
                w='100%'
            >
                {t('header.saves')}
            </UIButton>
        </>}
    />;
};
