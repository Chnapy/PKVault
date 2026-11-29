import { useQueries, type UseQueryResult } from '@tanstack/react-query';
import { getStorageGetPkmsLegalityQueryKey, storageGetPkmsLegality } from '../../../data/sdk/storage/storage.gen';

// ids are sent in the URL, a whole save in one request would be too long
const chunkSize = 30;

const toInvalidIds = (response: Awaited<ReturnType<typeof storageGetPkmsLegality>>) => Object.values(response.data)
    .filter(legality => legality && !legality.isValid)
    .map(legality => legality!.id);

const combine = (results: UseQueryResult<string[]>[]) => ({
    invalidIds: new Set(results.flatMap(result => result.data ?? [])),
    isPending: results.some(result => result.isPending),
});

/**
 * Ids of the pokemons which are not legal, among the given ones.
 * Fetched only when enabled, since it concerns a whole storage.
 */
export const useAtlasAlerts = (saveId: number | null, pkmIds: string[], enabled: boolean) => {
    const chunks = enabled
        ? Array.from(
            { length: Math.ceil(pkmIds.length / chunkSize) },
            (_, i) => pkmIds.slice(i * chunkSize, (i + 1) * chunkSize),
        )
        : [];

    return useQueries({
        queries: chunks.map(ids => ({
            // same prefix as other legality queries, so they are invalidated together
            queryKey: [ ...getStorageGetPkmsLegalityQueryKey(), saveId ?? 0, 'atlas', ids ],
            queryFn: async () => toInvalidIds(await storageGetPkmsLegality({ saveId, pkmIds: ids })),
        })),
        combine,
    });
};
