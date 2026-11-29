import { useMediaQuery } from '@mantine/hooks';
import { baseTheme } from '../../base-theme';

/**
 * The storage rail needs room beside the box.
 * On narrower screens the storage page keeps its two-panels layout.
 */
export const useStorageRailVisible = () => useMediaQuery(
    `(min-width: ${baseTheme.breakpoints.md})`,
    false,
    { getInitialValueInEffect: false },
);
