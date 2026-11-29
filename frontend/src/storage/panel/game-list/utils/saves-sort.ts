import type { SaveInfosDTO } from '../../../../data/sdk/model';

export type SavesSort = 'last-modified' | 'generation' | 'play-time';

export const savesSortKey = 'saves-sort';

export const savesSortDefault: SavesSort = 'last-modified';

export const savesSortFns: Record<SavesSort, (a: SaveInfosDTO, b: SaveInfosDTO) => number> = {
    'last-modified': (a, b) => a.lastWriteTime > b.lastWriteTime ? -1 : 1,
    'generation': (a, b) => {
        if (a.generation !== b.generation)
            return a.generation - b.generation;

        return a.displayedVersion - b.displayedVersion;
    },
    'play-time': (a, b) => b.playTimeInSeconds - a.playTimeInSeconds,
};
