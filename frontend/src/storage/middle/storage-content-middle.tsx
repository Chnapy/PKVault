import { Tooltip } from '@mantine/core';
import { XIcon } from 'lucide-react';
import type React from 'react';
import { useTranslate } from '../../translate/i18n';
import { UIActionIcon } from '../../ui/form/button/ui-action-icon';
import { useStorageRailVisible } from '../../ui/storage/storage-rail/use-storage-rail-visible';
import { UISplitButton } from '../../ui/storage/storage-content/middle/ui-split-button';
import { UIStorageContentMiddle } from '../../ui/storage/storage-content/middle/ui-storage-content-middle';
import { useCurrentStorage } from '../panel/storage-panel-context';
import { Route } from '../../routes/storage';
import { useStorageGetBoxes } from '../../data/sdk/storage/storage.gen';

export const StorageContentMiddle: React.FC = () => {
    const leftStorage = useCurrentStorage('left');
    const rightStorage = useCurrentStorage('right');

    const hasMultipleMainBoxesQuery = useStorageGetBoxes(undefined, {
        query: {
            select: data => data.data.length > 1,
        },
    });

    const toRightEnabled = Route.useSearch({
        select: select => {
            const left = leftStorage.getStorage(select.storages);
            return left
                && left.saveId !== rightStorage.getStorage(select.storages)?.saveId
                && (!!left.saveId || !!hasMultipleMainBoxesQuery.data);
        },
    });

    const toLeftEnabled = Route.useSearch({
        select: select => {
            const right = rightStorage.getStorage(select.storages);
            return right
                && right.saveId !== leftStorage.getStorage(select.storages)?.saveId
                && (!!right.saveId || !!hasMultipleMainBoxesQuery.data);
        },
    });

    const navigate = Route.useNavigate();

    const railVisible = useStorageRailVisible();
    const { t } = useTranslate();

    return <UIStorageContentMiddle>
        {railVisible && <Tooltip label={t('storage.rail.close-destination')}>
            <UIActionIcon
                name='close-destination'
                controlLabel={t('storage.rail.close-destination')}
                aria-label={t('storage.rail.close-destination')}
                variant='default'
                size='sm'
                onClick={() => navigate({
                    search: search => {
                        const left = leftStorage.getStorage(search.storages);

                        return {
                            ...search,
                            storages: left ? [ left ] : [],
                            selected: search.selected?.storage === 1 ? undefined : search.selected,
                        };
                    },
                })}
            >
                <XIcon />
            </UIActionIcon>
        </Tooltip>}

        <UISplitButton
            direction='right'
            position='top'
            disabled={!toRightEnabled}
            onClick={() => navigate({
                search: search => {
                    const left = leftStorage.getStorage(search.storages);
                    if (!left)
                        return search;

                    return {
                        ...search,
                        storages: rightStorage.setStorage(search.storages, { ...left }),
                    };
                },
            })}
        />

        <UISplitButton
            direction='left'
            position='bottom'
            disabled={!toLeftEnabled}
            onClick={() => navigate({
                search: search => {
                    const right = rightStorage.getStorage(search.storages);
                    if (!right)
                        return search;

                    return {
                        ...search,
                        storages: leftStorage.setStorage(search.storages, { ...right }),
                    };
                },
            })}
        />
    </UIStorageContentMiddle>;
};
