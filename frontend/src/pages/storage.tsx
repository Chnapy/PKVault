import React from "react";
import { withErrorCatcher } from '../error/with-error-catcher';
import { StorageAtlas } from '../storage/atlas/storage-atlas';
import { StorageContentMiddle } from '../storage/middle/storage-content-middle';
import { useSyncMoveDestination } from '../storage/move/hooks/use-move-destination';
import { StoragePanelWrapperDetails } from '../storage/panel/storage-panel-wrapper-details';
import { StorageRail } from '../storage/rail/storage-rail';
import { Route } from '../routes/storage';
import { UIStorageContent } from '../ui/storage/storage-content/ui-storage-content';
import { useStorageRailVisible } from '../ui/storage/storage-rail/use-storage-rail-visible';

export const StoragePage: React.FC = withErrorCatcher('default', () => {
  console.log('page storage')

  useSyncMoveDestination();

  const railVisible = useStorageRailVisible();
  const hasDestination = Route.useSearch({ select: search => !!search.storages?.[ 1 ] });

  // the atlas is opened from the rail
  const showAtlas = Route.useSearch({ select: search => !!search.atlas }) && railVisible;

  // without rail, the second panel is the only way to choose another storage
  const showDestination = !showAtlas && (!railVisible || hasDestination);

  return (
    <UIStorageContent
      id='move-container'
      rail={railVisible && <StorageRail />}
      left={showAtlas ? <StorageAtlas /> : <StoragePanelWrapperDetails />}
      right={showDestination && <StoragePanelWrapperDetails />}
      // with a destination open there is no room left for a third column
      dockDetails={!showDestination && !showAtlas}
      middle={<StorageContentMiddle />}
    />
  );
});
