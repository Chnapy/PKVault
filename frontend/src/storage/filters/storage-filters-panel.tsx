import type React from 'react';
import { UIStorageFiltersPanel } from '../../ui/storage/storage-content/bottom/ui-storage-filters-panel';
import { StorageFiltersContent } from './storage-filters-content';
import { StorageFiltersHeader } from './storage-filters-header';

export const StorageFiltersPanel: React.FC = () => {

    return <UIStorageFiltersPanel header={<StorageFiltersHeader />}>
        <StorageFiltersContent />
    </UIStorageFiltersPanel>;
};
