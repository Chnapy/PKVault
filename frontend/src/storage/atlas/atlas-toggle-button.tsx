import { GridIcon, LayoutGridIcon } from 'lucide-react';
import type React from 'react';
import { Route } from '../../routes/storage';
import { useTranslate } from '../../translate/i18n';
import { UIButton } from '../../ui/form/button/ui-button';
import { useControls } from '../../ui/interaction/controls/use-controls';
import { useMoveContext } from '../../ui/interaction/move/context/use-move-context';

export const AtlasToggleButton: React.FC = () => {
    const { t } = useTranslate();
    const navigate = Route.useNavigate();
    const opened = Route.useSearch({ select: search => !!search.atlas });
    // the atlas hides the boxes where a move can end
    const moving = useMoveContext().useMoveStore(s => s.state.status !== 'idle');

    const label = opened ? t('storage.atlas.close') : t('storage.atlas.open');

    const toggle = () => navigate({
        search: search => ({
            ...search,
            atlas: search.atlas ? undefined : true,
            selected: undefined,
            // the atlas shows the main storage only
            storages: search.atlas ? search.storages : search.storages?.slice(0, 1),
        }),
    });

    // shortcut from anywhere in the page
    useControls('storage-atlas-shortcut', false, 1, [
        !moving && {
            name: 'atlas',
            label,
            triggers: {
                keyboard: {
                    type: 'keyboard',
                    values: [ 'KeyG' ],
                },
                gamepad: {
                    type: 'gamepad',
                    values: [ 'SELECT' ],
                },
            },
            spread: true,
            action: (event: unknown) => {
                // letters typed in a field are not shortcuts
                if ((event as { target?: unknown }).target instanceof HTMLInputElement)
                    return;

                toggle();
            },
        },
    ], { enabled: !moving });

    return <UIButton
        name='rail-atlas'
        controlLabel={label}
        onClick={toggle}
        disabled={moving}
        variant={opened ? 'filled' : 'default'}
        leftSection={opened ? <GridIcon /> : <LayoutGridIcon />}
        w='100%'
    >
        {label}
    </UIButton>;
};
