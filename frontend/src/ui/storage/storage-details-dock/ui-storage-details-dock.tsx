import { Card, EmptyState } from '@mantine/core';
import { clsx } from 'clsx';
import { MousePointerClickIcon } from 'lucide-react';
import type React from 'react';
import { useTranslate } from '../../../translate/i18n';
import { WithControlsIcons } from '../../interaction/controls/icons/with-controls-icons';
import { usePanelControls } from '../../layout/hooks/use-panel-controls';
import { detailsDockScopeId } from './details-dock-context';
import classes from './ui-storage-details-dock.module.css';

export const UIStorageDetailsDock: React.FC<{
    targetRef: React.Ref<HTMLDivElement>;
}> = ({ targetRef }) => {
    const { t } = useTranslate();

    const { panelProps, controlIcons } = usePanelControls(detailsDockScopeId);

    return <WithControlsIcons placement='in' icons={controlIcons('open')}
        {...panelProps}
        className={clsx(classes.uiStorageDetailsDock, panelProps.className)}
    >
        {/* filled through a portal by the panel which owns the selection, must stay empty here */}
        <div ref={targetRef} className={classes.content} />

        <Card withBorder className={classes.empty} style={{ justifyContent: 'center' }}>
            <EmptyState
                size='sm'
                icon={<MousePointerClickIcon />}
                title={t('storage.details-dock.empty')}
            />
        </Card>
    </WithControlsIcons>;
};
