import type { MoveAction, MoveSource, MoveState } from './move-state';

export const moveReducer = <P>(state: MoveState<P>, action: MoveAction): MoveState<P> => {
    // console.log(action.type, action)
    switch (action.type) {
        case 'START_DRAG':
            if (state.status !== 'idle') return state;

            return {
                status: 'dragging',
                source: action.source as MoveSource<P>,
                trigger: action.trigger,
                slotsStates: action.slotsStates,
            };

        case 'UPDATE_FOCUS':
            if (state.status !== 'dragging' || state.trigger !== 'click') return state;

            return {
                ...state,
                trigger: 'focus',
            };

        // a held mouse drag becomes a "click to drop" move, to survive the button release
        case 'HOLD':
            if (state.status !== 'dragging' || state.trigger !== 'drag') return state;

            return {
                ...state,
                trigger: 'click',
            };

        case 'UPDATE_SLOTS':
            if (state.status !== 'dragging') return state;

            return {
                ...state,
                slotsStates: action.slotsStates,
                preview: undefined,
            };

        case 'PREVIEW':
            if (state.status !== 'dragging') return state;

            if (state.preview?.containerId === action.preview.containerId
                && state.preview.slots.join() === action.preview.slots.join()
            ) return state;

            return {
                ...state,
                preview: action.preview,
            };

        case 'DROP':
            if (state.status !== 'dragging') return state;
            return { status: 'loading', source: state.source, target: { ...action.target } };

        case 'COMPLETE':
            if (state.status !== 'loading') return state;
            return { status: 'idle' };

        case 'CANCEL':
            if (state.status !== 'dragging') return state;
            return { status: 'idle' };
    }
};
