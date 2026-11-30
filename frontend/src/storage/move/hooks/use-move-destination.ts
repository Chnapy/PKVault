import { useLocalStorage } from '@mantine/hooks';
import { useRouter } from '@tanstack/react-router';
import React from 'react';
import { create } from 'zustand';
import { useSaveInfosGetAll } from '../../../data/sdk/save-infos/save-infos.gen';
import { Route } from '../../../routes/storage';
import type { MoveSource } from '../../../ui/interaction/move/state/move-state';
import { useMoveContext } from '../../../ui/interaction/move/context/use-move-context';
import { useStorageRailVisible } from '../../../ui/storage/storage-rail/use-storage-rail-visible';
import { filterIsDefined } from '../../../util/filter-is-defined';
import { savesSortDefault, savesSortFns, savesSortKey, type SavesSort } from '../../panel/game-list/utils/saves-sort';
import { useCurrentStorage } from '../../panel/storage-panel-context';
import type { MoveContainerValue, MoveParams } from '../move-container-fns';
import { useDroppableValidation } from './use-droppable-validation';

/** True while the destination panel was opened by a pickup, and not by the user. */
const useAutoDestinationStore = create<{ autoOpened: boolean }>()(() => ({ autoOpened: false }));

/**
 * To call right after a pickup from a "move" button:
 * opens a destination if there is none, so the user sees where to drop.
 */
export const useOpenDestinationOnPickup = () => {
    const { useMoveStore, getContainerValue } = useMoveContext<MoveContainerValue>();
    const railVisible = useStorageRailVisible();
    const navigate = Route.useNavigate();
    const destinationStorage = useCurrentStorage('right');

    const saveInfosQuery = useSaveInfosGetAll();
    const [ savesSort ] = useLocalStorage<SavesSort>({
        key: savesSortKey,
        defaultValue: savesSortDefault,
    });

    return () => {
        const { state } = useMoveStore.getState();
        if (!railVisible || state.status !== 'dragging')
            return;

        const source = getContainerValue(state.source.containerId);
        const sourceSaveId = 'saveId' in source ? source.saveId ?? null : null;

        // from a save we suggest Iris Vault, from Iris Vault the first save of the rail
        const suggestedSaveId = sourceSaveId !== null
            ? null
            : Object.values(saveInfosQuery.data?.data ?? {})
                .filter(filterIsDefined)
                .sort(savesSortFns[ savesSort ])[ 0 ]?.id;

        if (suggestedSaveId === undefined)
            return;

        navigate({
            search: search => {
                if (search.storages?.[ 1 ])
                    return search;

                useAutoDestinationStore.setState({ autoOpened: true });

                return {
                    ...search,
                    storages: destinationStorage.setStorage(search.storages, { saveId: suggestedSaveId }),
                };
            },
        });
    };
};

/**
 * Drop targets are computed when a move starts, for the storages displayed at that time.
 * This computes them again when displayed storages or boxes change during the move.
 * It also closes a destination opened by a pickup if the move is cancelled.
 */
export const useSyncMoveDestination = () => {
    const { useMoveStore, dragStartComputeSlotStates } = useMoveContext<unknown, MoveParams>();
    const { prefetchQueries } = useDroppableValidation(() => true);
    const router = useRouter();
    const navigate = Route.useNavigate();

    const leftStorage = useCurrentStorage('left');

    const status = useMoveStore(s => s.state.status);
    const storagesKey = Route.useSearch({ select: search => JSON.stringify(search.storages ?? []) });

    const validatedKeyRef = React.useRef('');

    // keep the storages used by the initial computation, before any navigation
    React.useEffect(() => useMoveStore.subscribe((next, previous) => {
        if (previous.state.status === 'idle' && next.state.status === 'dragging')
            validatedKeyRef.current = JSON.stringify(router.latestLocation.search.storages ?? []);
    }), [ router, useMoveStore ]);

    React.useEffect(() => {
        const { state, dispatch } = useMoveStore.getState();
        if (state.status !== 'dragging' || storagesKey === validatedKeyRef.current)
            return;

        let outdated = false;

        prefetchQueries(state.source as MoveSource<MoveParams>).then(() => {
            const current = useMoveStore.getState().state;
            if (outdated || current.status !== 'dragging')
                return;

            validatedKeyRef.current = storagesKey;
            dispatch({
                type: 'UPDATE_SLOTS',
                slotsStates: dragStartComputeSlotStates(current.source),
            });
        });

        return () => {
            outdated = true;
        };
        // prefetchQueries is a new function on each render
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ storagesKey, status ]);

    const previousStatusRef = React.useRef(status);

    React.useEffect(() => {
        const previousStatus = previousStatusRef.current;
        previousStatusRef.current = status;

        if (status !== 'idle' || previousStatus === 'idle')
            return;

        const { autoOpened } = useAutoDestinationStore.getState();
        useAutoDestinationStore.setState({ autoOpened: false });

        // "dragging" directly to "idle" means the move was cancelled
        if (autoOpened && previousStatus === 'dragging')
            navigate({
                search: search => {
                    const left = leftStorage.getStorage(search.storages);

                    return {
                        ...search,
                        storages: left ? [ left ] : [],
                    };
                },
            });
    }, [ status, navigate, leftStorage ]);
};
