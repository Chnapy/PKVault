import type React from 'react';
import { UIStorageFiltersPanel } from '../../ui/storage/storage-content/bottom/ui-storage-filters-panel';
import { StorageFiltersContent } from './storage-filters-content';
import { StorageFiltersHeader } from './storage-filters-header';
import { StorageFiltersViewContent } from './storage-filters-view-content';

export const StorageFiltersPanel: React.FC = () => {

    return <UIStorageFiltersPanel header={<StorageFiltersHeader />}>
        <StorageFiltersContent />
        <StorageFiltersViewContent />
    </UIStorageFiltersPanel>;
};
