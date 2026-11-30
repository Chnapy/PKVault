import React from 'react';
import { useFtpSync } from '../../data/sdk/ftp/ftp.gen';
import { useSettingsGet } from '../../data/sdk/settings/settings.gen';

const CHECK_EVERY_MS = 60_000;

/**
 * While the app is open, asks the backend every minute to fetch the console saves that are due
 * (each console has its own interval, checked by the backend).
 * The saves are also fetched by the backend when the app opens.
 */
export const useFtpAutoSync = () => {
    const settingsQuery = useSettingsGet();
    // no overlap guard needed: the backend runs one synchronization at a time
    const { mutate } = useFtpSync();

    const consoles = settingsQuery.data?.data.settingsMutable.ftP_CONSOLES ?? [];
    const hasConsole = consoles.some(console => console.enabled && console.saves.length > 0);
    const hasPeriodicConsole = consoles.some(console => console.enabled && console.syncIntervalMinutes > 0 && console.saves.length > 0);

    // once when the app opens: reloads the saves when the backend startup download finished late
    const startupSyncDone = React.useRef(false);
    React.useEffect(() => {
        if (!hasConsole || startupSyncDone.current)
            return;

        startupSyncDone.current = true;
        mutate({ params: { force: false } });
    }, [ hasConsole, mutate ]);

    React.useEffect(() => {
        if (!hasPeriodicConsole)
            return;

        const interval = setInterval(() => {
            mutate({ params: { force: false } });
        }, CHECK_EVERY_MS);

        return () => clearInterval(interval);
    }, [ hasPeriodicConsole, mutate ]);
};
