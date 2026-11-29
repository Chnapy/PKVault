let requested = false;

/** Asks the next displayed box to take focus on its first slot. */
export const requestBoxFocus = () => {
    requested = true;
};

/** True only once after a request. */
export const consumeBoxFocusRequest = () => {
    const wasRequested = requested;
    requested = false;
    return wasRequested;
};
