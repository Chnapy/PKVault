import { useMergedRef } from '@mantine/hooks';
import type React from 'react';
import { WithControlsIcons } from '../../../interaction/controls/icons/with-controls-icons';
import { useDragControls } from '../../../interaction/focus-controls/common-controls/drag-controls';
import { useFocusControls } from '../../../interaction/focus-controls/use-focus-controls';
import { useDragSubmitting } from '../../../interaction/move/hooks/use-drag-submitting';
import { useDroppable } from '../../../interaction/move/hooks/use-droppable';
import { UISpeciesImgSkeleton } from '../../../sprite-img/species-img/ui-species-img-skeleton';
import { useCurrentPanel } from '../../storage-content/context/ui-panel-context';
import { UIStorageItemBase, type UIStorageItemBaseProps } from '../base/ui-storage-item-base';

export type UIStorageItemPlaceholderProps<C = unknown> =
    & Omit<UIStorageItemBaseProps, 'slot'>
    & {
        nodeId: string;
        container: C;
        slot: number;
        globalOrder: number;
    };

export const UIStorageItemPlaceholder: React.FC<UIStorageItemPlaceholderProps> = ({
    label,
    nodeId,
    container,
    slot,
    globalOrder,
    loading,
    ...buttonProps
}) => {
    const panel = useCurrentPanel();

    const droppable = useDroppable({
        targetContainer: container,
        targetPosition: slot,
        targetId: undefined,
    });

    const submitting = useDragSubmitting(container, slot);
    loading ||= submitting;

    const dragControls = useDragControls({
        droppable,
        droppableMain: true,
        disabled: loading,
    });

    const { focusProps, controlProps, controlIcons } = useFocusControls({
        scopeNodeId: nodeId,
        order: globalOrder,
        onFocus: ({ node }) => {
            droppable.focusNode(node);
            droppable.showPreview();

            panel.normalizeCurrentPanel();
        },
        controls: [
            ...dragControls,
        ],
    });

    const ref = useMergedRef(
        focusProps.ref,
        buttonProps.ref,
    );

    return <WithControlsIcons placement='out' icons={controlIcons('drop')}>
        <UIStorageItemBase
            label={droppable.helpText}
            loading={loading}
            data-move-preview={droppable.isPreview || undefined}
            onPointerEnter={droppable.showPreview}
            {...focusProps}
            {...controlProps('drop')}
            {...buttonProps}
            ref={ref}
        >
            <UISpeciesImgSkeleton visible={false} />
        </UIStorageItemBase>
    </WithControlsIcons>;
};
