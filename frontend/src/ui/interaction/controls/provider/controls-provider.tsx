import { useLocalStorage } from '@mantine/hooks';
import React from 'react';
import { addGamepadEventListener } from '../gamepad/gamepad-event';
import { gamepadLoop, getGamepads } from '../gamepad/gamepad-loop';
import { controlsContext, createControlsStore, type ControlsContext, type ControlTriggerType } from './controls-context';

export const ControlsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

    const [ enableGamepad, setEnableGamepad ] = useLocalStorage<boolean>({
        key: 'enable-gamepad',
        defaultValue: true,
    });

    const [ methods ] = React.useState((): Pick<ControlsContext, 'useControlsStore' | 'toggleGamepad'> => ({
        useControlsStore: createControlsStore(
            enableGamepad && getGamepads().some(v => v) ? 'gamepad' : undefined,
        ),
        toggleGamepad: () => setEnableGamepad(v => !v),
    }));

    React.useEffect(() => {
        const getState = methods.useControlsStore.getState;
        const setState = methods.useControlsStore.setState;

        const updateState = (state: ControlTriggerType) => setState(s => {
            const currentType = s.currentType;
            if (currentType === state) return s;

            console.info('update controls state', currentType, '->', state);
            return {
                ...s,
                currentType: state,
            };
        });

        const mouseListener = () => {
            updateState('mouse');
        };
        window.addEventListener('mousedown', mouseListener);
        window.addEventListener('mousemove', mouseListener);

        if (!enableGamepad) {
            updateState('mouse');
            return () => {
                window.removeEventListener('mousemove', mouseListener);
                window.removeEventListener('mousedown', mouseListener);
            };
        }

        // sort & filter based on order + spread
        const getSortedFilteredControls = () => {
            const sortedControls = [ ...getState().controls.values() ].flat()
                .sort((c1, c2) => c2.order - c1.order);

            // currentOrder can be undefined even with focused element
            // if no controls are passed from it
            const currentOrder = sortedControls.find(c => c.focused)?.order;

            // console.log('SELECT TOUCH', currentOrder,
            //     sortedControls
            //         .filter(c => c.order === currentOrder || c.spread)
            //         .sort((c1, c2) => c1.order === currentOrder ? -1 : 0),
            //     sortedControls
            // )

            return sortedControls
                .filter(c => c.order === currentOrder || c.spread)
                .sort((c1, c2) => c1.order === currentOrder ? -1 : 0);
        };

        const keydownListener = (e: KeyboardEvent) => {
            // avoid gamepad/keyboard conflicts
            if (getGamepads().some(Boolean))
                return;

            if (
                (!document.activeElement || document.activeElement.nodeName !== 'INPUT')
                && !e.shiftKey
                && !e.ctrlKey
                && !e.altKey
                && !e.metaKey
            ) {
                updateState('keyboard');

                for (const control of getSortedFilteredControls()) {
                    const listeners = control.triggers.keyboard?.listeners ?? [ 'onKeyDown' ];
                    const codes = control.triggers.keyboard?.values ?? [];

                    if (listeners.includes('onKeyDown')) {
                        for (const code of codes) {
                            if (e.code === code) {
                                const triggerClick = !!control.ref?.current && !!control.triggers.mouse?.values.includes('left-click');

                                if (triggerClick) {
                                    control.ref?.current.click();
                                    if (control.ref?.current instanceof HTMLElement)
                                        control.ref.current.focus();
                                } else {
                                    control.action?.(e as never, getState().currentType, code);
                                }
                            }
                        }
                    }
                }
            }
        };
        window.addEventListener('keydown', keydownListener);

        const removeGamepadListener = addGamepadEventListener(e => {
            updateState('gamepad');

            if (!e.detail.button)
                return;

            const controls = getSortedFilteredControls()
                .filter(c => c.triggers.gamepad?.values.includes(e.detail.button!));

            const controlWithPressedSuite = controls
                .find(c => c.triggers.gamepad?.allowPressedSuite);

            if (e.detail.trigger === 'down' && controlWithPressedSuite) {
                const interval = controlWithPressedSuite.triggers.gamepad?.allowPressedSuite ?? 0;
                const shouldTrigger = !(e.detail.pressedSuite % interval);
                if (!shouldTrigger)
                    return;

                console.info('gamepad pressing', e.detail.button, e.detail.pressedSuite, shouldTrigger, { controlWithPressedSuite });

                controlWithPressedSuite.action?.(e as never, getState().currentType, e.detail.button);
            }

            else if (e.detail.pressedSuite <= 1) {

                const controlBasic = controls
                    .find(c => !c.triggers.gamepad?.allowPressedSuite);
                if (!controlBasic)
                    return;
                // return console.log('BAR', controls, getState().controls.values());

                const triggerBasicPress = controlBasic.triggers.gamepad?.allowOnFocus
                    ? e.detail.trigger === 'down'
                    // Mostly use 'up' to avoid cases when controls change between down & up
                    : e.detail.trigger === 'up';
                // const triggerBasicPress = controlWithPressedSuite
                //     ? e.detail.trigger === 'up'
                //     : e.detail.trigger === 'down';

                if (!triggerBasicPress)
                    return;

                const triggerClick = !!controlBasic.ref?.current && !!controlBasic.triggers.mouse?.values.includes('left-click');

                console.info('gamepad pressed', e.detail.button, { controlBasic, triggerClick });

                if (triggerClick) {
                    controlBasic.ref?.current.click();
                    if (controlBasic.ref?.current instanceof HTMLElement)
                        controlBasic.ref.current.focus();
                } else {
                    controlBasic.action?.(e as never, getState().currentType, e.detail.button);
                }
            }
        });

        const cancelGamepadLoop = gamepadLoop();

        return () => {
            cancelGamepadLoop();
            removeGamepadListener();

            window.removeEventListener('mousemove', mouseListener);
            window.removeEventListener('mousedown', mouseListener);
            window.removeEventListener('keydown', keydownListener);
        };
    }, [ enableGamepad, methods.useControlsStore ]);

    const finalMethods = React.useMemo((): ControlsContext => ({
        ...methods,
        enableGamepad,
    }), [ enableGamepad, methods ]);

    return <controlsContext.Provider value={finalMethods}>
        {children}
    </controlsContext.Provider>
};
