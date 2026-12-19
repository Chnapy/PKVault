import React from 'react';
import type { GameVersion } from '../data/sdk/model';
import { useStaticDataGet } from '../data/sdk/static-data/static-data.gen';

export type StaticData = ReturnType<typeof useStaticData>;

/**
 * Returns static-data as defined,
 * since static-data must be loaded once on app start.
 */
export const useStaticData = () => {
    const { data } = useStaticDataGet();

    return React.useMemo(() => {

        if (!data) {
            throw new Error('Static data not loaded');
        }

        const { items } = data.data;

        const getItemKey = (version: GameVersion, itemValue: number) => items.versionItems
            .find(entry => entry.versions.includes(version))
            ?.comboInventoryItems[ itemValue ];

        const getItem = (version: GameVersion, itemValue: number | string) => {
            const key = typeof itemValue === 'string'
                ? itemValue
                : getItemKey(version, itemValue);

            if (key === undefined) {
                console.warn('Item key not found', { version, itemValue });
                return;
            }

            const value = items.items[ key ];
            if (!value)
                console.warn('Item key not found', { version, itemValue, key });
            return value;
        };

        const isItemCompatible = (version: GameVersion, itemKey: string, held: boolean) => {
            const versionItems = items.versionItems.find(entry => entry.versions.includes(version));
            const entry = Object.entries(versionItems?.comboInventoryItems ?? {}).find(([ _, value ]) => value === itemKey);
            if (!held)
                return entry !== undefined;

            const itemValue = Number(entry?.[ 0 ] ?? -1);
            return versionItems?.allowedHeldItems.includes(itemValue) ?? false;
        };

        return {
            ...data.data,

            itemUnknown: items.items[ 'mega-pendant' ]!,
            itemPokeball: items.items[ 'poke-ball' ]!,
            getItemKey,
            getItem,
            isItemCompatible,
        };
    }, [ data ]);
};
