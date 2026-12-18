import type React from 'react';
import { UIStorageFiltersPanel, type UIStorageFiltersPanelProps } from '../../ui/storage/storage-content/bottom/ui-storage-filters-panel';
import { StorageFiltersContent } from './storage-filters-content';
import { StorageFiltersHeader } from './storage-filters-header';

export const StorageFiltersPanel: React.FC<Pick<UIStorageFiltersPanelProps, 'stickTop'>> = ({ stickTop }) => {

    return <UIStorageFiltersPanel stickTop={stickTop} header={<StorageFiltersHeader />}>
        <StorageFiltersContent />
    </UIStorageFiltersPanel>;
};
