import React from 'react';

/** Focus scope of the details shown in the dock. */
export const detailsDockScopeId = 'storage-details';

/**
 * - `undefined`: no dock, details are shown in a popover
 * - `null`: dock is used but not mounted yet
 * - element: where panels must render their details
 */
export const detailsDockContext = React.createContext<HTMLElement | null | undefined>(undefined);

export const useDetailsDock = () => React.use(detailsDockContext);
