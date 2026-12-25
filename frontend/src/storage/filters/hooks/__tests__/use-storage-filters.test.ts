import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PkmSaveDTO } from '../../../../data/sdk/model';
import { useStorageFilter } from '../use-storage-filters';

const mockSearch: Record<string, unknown> = {};

vi.mock('../../../../routes/storage', () => ({
    Route: {
        useSearch: ({ select }: { select: (search: Record<string, unknown>) => unknown }) => select(mockSearch),
    },
}));

vi.mock('../../../../hooks/use-static-data', () => ({
    useStaticData: () => ({
        species: {},
        items: { items: {} },
        abilities: {},
        natures: {
            3: { id: 3, name: 'Adamant' },
            15: { id: 15, name: 'Modest' },
        },
        versions: {},
        getItem: () => undefined,
    }),
}));

const makePkm = (overrides: Partial<PkmSaveDTO> = {}): PkmSaveDTO => ({
    id: 'pkm-1',
    species: 25,
    version: 50,
    heldItem: 0,
    ability: 9,
    isAbilityHidden: false,
    nature: 3,
    isShiny: false,
    isAlpha: false,
    gender: 0,
    types: [ 13 ],
    ribbons: {},
    ...overrides,
} as PkmSaveDTO);

describe('useStorageFilter extra filters', () => {
    beforeEach(() => {
        for (const key of Object.keys(mockSearch)) {
            delete mockSearch[ key ];
        }
    });

    it('filters by nature name (case-insensitive)', () => {
        mockSearch.filterNatureName = 'ada';
        const { result } = renderHook(() => useStorageFilter());

        expect(result.current(makePkm({ nature: 3 }))).toBe(true);
        expect(result.current(makePkm({ nature: 15 }))).toBe(false);
    });

    it('filters by alpha status', () => {
        mockSearch.filterAlpha = [ true ];
        const { result } = renderHook(() => useStorageFilter());

        expect(result.current(makePkm({ isAlpha: true }))).toBe(true);
        expect(result.current(makePkm({ isAlpha: false }))).toBe(false);
    });

    it('filters by ribbons presence', () => {
        mockSearch.filterHasRibbons = [ true ];
        const { result } = renderHook(() => useStorageFilter());

        expect(result.current(makePkm({ ribbons: { RibbonChampionPaldea: 1 } }))).toBe(true);
        expect(result.current(makePkm({ ribbons: {} }))).toBe(false);
        expect(result.current(makePkm({ ribbons: undefined }))).toBe(false);
    });

    it('filters by hidden ability status', () => {
        mockSearch.filterHiddenAbility = [ true ];
        const { result } = renderHook(() => useStorageFilter());

        expect(result.current(makePkm({ isAbilityHidden: true }))).toBe(true);
        expect(result.current(makePkm({ isAbilityHidden: false }))).toBe(false);
    });

    it('supports combining multiple extra filters', () => {
        mockSearch.filterNatureName = 'Modest';
        mockSearch.filterAlpha = [ true ];
        mockSearch.filterHasRibbons = [ true ];
        mockSearch.filterHiddenAbility = [ true ];
        const { result } = renderHook(() => useStorageFilter());

        expect(result.current(makePkm({
            nature: 15,
            isAlpha: true,
            ribbons: { RibbonChampionSinnoh: 1 },
            isAbilityHidden: true,
        }))).toBe(true);

        expect(result.current(makePkm({
            nature: 15,
            isAlpha: true,
            ribbons: {},
            isAbilityHidden: true,
        }))).toBe(false);
    });
});
