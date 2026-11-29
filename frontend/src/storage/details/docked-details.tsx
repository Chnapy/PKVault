import React from 'react';
import { createPortal } from 'react-dom';
import { useTranslate } from '../../translate/i18n';
import { useControls } from '../../ui/interaction/controls/use-controls';
import { getBackControl } from '../../ui/interaction/focus-controls/common-controls/back-controls';
import { Focus } from '../../ui/interaction/focus/provider/use-focus-context';
import { FocusScope } from '../../ui/interaction/focus/scope/focus-scope';
import { useFocusScopeContext } from '../../ui/interaction/focus/scope/use-focus-scope-context';
import { detailsDockScopeId } from '../../ui/storage/storage-details-dock/details-dock-context';

type DockedDetailsProps = {
    target: HTMLElement;
    /** Called by the back control. When absent, back only leaves the dock. */
    onClose?: () => void;
    children: React.ReactNode;
};

/**
 * Renders panel details inside the dock, with the same focus behaviour as the details popover.
 * Being a portal, children keep the panel context they come from.
 */
export const DockedDetails: React.FC<DockedDetailsProps> = ({ target, onClose, children }) => {
    const { t } = useTranslate();

    const order = useFocusScopeContext().parentsIds.length;
    const isInScope = Focus.useIsInScopeStack(detailsDockScopeId);
    const { popScope } = Focus.usePushPopScope();

    useControls(
        `${detailsDockScopeId}_dock`,
        true,
        order,
        [
            getBackControl({
                label: onClose ? t('action.close') : t('action.back'),
                action: () => {
                    if (onClose)
                        onClose();
                    else
                        popScope(detailsDockScopeId);
                },
            }),
        ],
        { enabled: isInScope },
    );

    return createPortal(
        // no parent node: leaving the scope gives focus back to the selected pokemon
        <FocusScope id={detailsDockScopeId}>
            {children}
        </FocusScope>,
        target,
    );
};
