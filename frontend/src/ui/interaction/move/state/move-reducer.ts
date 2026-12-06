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
                quantity: state.quantity,
            };

        case 'UPDATE_FOCUS':
            if (state.status !== 'dragging' || state.trigger !== 'click') return state;

            return {
                ...state,
                trigger: 'focus',
            };

        case 'DROP':
            if (state.status !== 'dragging') return state;

            return {
                status: 'loading',
                source: state.source,
                target: { ...action.target },
                quantity: state.quantity,
            };

        case 'COMPLETE':
            if (state.status !== 'loading') return state;

            return {
                status: 'idle',
                quantity: state.quantity,
            };

        case 'CANCEL':
            if (state.status !== 'dragging') return state;

            return {
                status: 'idle',
                quantity: state.quantity,
            };

        case 'UPDATE_QUANTITY':
            return {
                ...state,
                quantity: action.quantity,
            };
    }
};
