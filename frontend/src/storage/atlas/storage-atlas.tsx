import { useViewportSize } from '@mantine/hooks';
import React from 'react';
import { usePkmIndex } from '../../data/hooks/use-pkm-index';
import { usePkmVariantIndex } from '../../data/hooks/use-pkm-variant-index';
import { BoxType, Gender, type PkmSaveDTO, type PkmVariantDTO } from '../../data/sdk/model';
import { useSaveInfosGetAll } from '../../data/sdk/save-infos/save-infos.gen';
import { useStaticData } from '../../hooks/use-static-data';
import { SpeciesImg } from '../../img/species-img';
import { Route } from '../../routes/storage';
import { useTranslate } from '../../translate/i18n';
import { UIStorageAtlas, type UIStorageAtlasBox } from '../../ui/storage/storage-atlas/ui-storage-atlas';
import { filterIsDefined } from '../../util/filter-is-defined';
import { useFilteredBoxes } from '../panel/hooks/use-filtered-boxes';
import { useCurrentStorage } from '../panel/storage-panel-context';
import { useAtlasAlerts } from './hooks/use-atlas-alerts';
import { requestBoxFocus } from './util/box-focus';
import { normalizeSearch } from './util/normalize-search';

type AtlasFilter = 'all' | 'shiny' | 'attached' | 'alerts';

export const StorageAtlas: React.FC = () => {
    const { t } = useTranslate();
    const staticData = useStaticData();
    const navigate = Route.useNavigate();
    const viewport = useViewportSize();

    const { getStorage, setStorage } = useCurrentStorage();
    const saveId = Route.useSearch({ select: search => getStorage(search.storages)?.saveId }) ?? null;

    const [ search, setSearch ] = React.useState('');
    const [ filter, setFilter ] = React.useState<AtlasFilter>('all');
    // keep typing fluid while hundreds of sprites are updated
    const searched = normalizeSearch(React.useDeferredValue(search));

    const saveInfosQuery = useSaveInfosGetAll();
    const boxesQuery = useFilteredBoxes(saveId);
    const pkmIndexQuery = usePkmIndex(saveId);

    const boxes = (boxesQuery.data?.data ?? [])
        .filter(box => box.type !== BoxType.Inventory)
        .sort((b1, b2) => b1.order - b2.order);

    // a Iris Vault slot holds one variant per generation, a save slot a single pokemon
    const getSlotPkms = (boxId: number, slot: number): (PkmVariantDTO | PkmSaveDTO)[] => {
        const value = pkmIndexQuery.data?.data.byBox[ boxId ]?.[ slot ];
        return Array.isArray(value) ? value : [ value ].filter(filterIsDefined);
    };

    const content = boxes.map(box => ({
        box,
        slots: Array.from({ length: box.slotCount }, (_, slot) => getSlotPkms(box.idInt, slot)),
    }));

    const allIds = content.flatMap(({ slots }) => slots.flatMap(pkms => pkms.map(pkm => pkm.id)));
    const alerts = useAtlasAlerts(saveId, allIds, filter === 'alerts');

    // attachment of a save pokemon is known by Iris Vault variants
    const variantsIndexQuery = usePkmVariantIndex();

    const isAttached = (pkm: PkmVariantDTO | PkmSaveDTO) => saveId === null
        ? !!(pkm as PkmVariantDTO).attachedSaveId
        : !!variantsIndexQuery.data?.data.byAttachedSave[ saveId ]?.[ pkm.idBase ];

    const getNames = (pkm: PkmVariantDTO | PkmSaveDTO) => {
        const forms = staticData.species[ pkm.species ]?.forms[ pkm.context ];
        return [ pkm.nickname, forms?.[ pkm.form ]?.name ?? forms?.[ 0 ]?.name ?? '' ];
    };

    const matches = (pkms: (PkmVariantDTO | PkmSaveDTO)[]) => {
        if (searched && !pkms.some(pkm => getNames(pkm).some(name => normalizeSearch(name).includes(searched))))
            return false;

        switch (filter) {
            case 'all': return true;
            case 'shiny': return pkms.some(pkm => pkm.isShiny);
            case 'attached': return pkms.some(isAttached);
            case 'alerts': return pkms.some(pkm => pkm.hasLoadError || alerts.invalidIds.has(pkm.id));
        }
    };

    const isFiltering = !!searched || filter !== 'all';
    let matchCount = 0;

    const atlasBoxes = content.map(({ box, slots }): UIStorageAtlasBox & { matchCount: number } => {
        let boxMatchCount = 0;

        const uiSlots = slots.map((pkms, slot) => {
            const shown = pkms.find(pkm => 'isMain' in pkm && pkm.isMain) ?? pkms[ 0 ];
            if (!shown)
                return { key: slot };

            const matched = matches(pkms);
            if (matched)
                boxMatchCount++;

            return {
                key: slot,
                dimmed: !matched,
                sprite: <SpeciesImg
                    species={shown.species}
                    context={shown.context}
                    form={shown.form}
                    isFemale={shown.gender === Gender.Female}
                    isShiny={shown.isShiny}
                    isEgg={shown.isEgg}
                    isShadow={shown.isShadow}
                />,
            };
        });

        matchCount += boxMatchCount;

        return {
            id: box.idInt.toString(),
            name: box.name,
            count: slots.filter(pkms => pkms.length > 0).length,
            slotCount: box.slotCount,
            slots: uiSlots,
            matchCount: boxMatchCount,
        };
    });

    const close = (boxId?: number) => navigate({
        search: previous => ({
            ...previous,
            atlas: undefined,
            selected: undefined,
            storages: boxId === undefined
                ? previous.storages
                : setStorage(previous.storages, { saveId, boxId }),
        }),
    });

    const filterLabels: Record<AtlasFilter, string> = {
        all: t('storage.atlas.filter.all'),
        shiny: t('storage.atlas.filter.shiny'),
        attached: t('storage.atlas.filter.attached'),
        alerts: t('storage.atlas.filter.alerts'),
    };

    const save = saveId === null ? undefined : saveInfosQuery.data?.data[ saveId ];

    // 3 boxes per row beside the rail, 6 slots each
    const slotWidth = ((viewport.width - 340) / 3 - 40) / 6;

    return <UIStorageAtlas
        storageName={save ? staticData.versions[ save.displayedVersion ]?.name ?? '' : 'Iris Vault'}
        search={search}
        onSearchChange={setSearch}
        filters={Object.entries(filterLabels).map(([ id, label ]) => ({ id, label }))}
        filter={filter}
        onFilterChange={value => setFilter(value as AtlasFilter)}
        matchCount={isFiltering ? matchCount : undefined}
        loading={pkmIndexQuery.isPending || (filter === 'alerts' && alerts.isPending)}
        spriteSize={Math.max(0.3, slotWidth / 80)}
        boxes={isFiltering ? atlasBoxes.filter(box => box.matchCount > 0) : atlasBoxes}
        onOpenBox={id => {
            // the atlas had the focus, the opened box takes it
            requestBoxFocus();
            close(Number(id));
        }}
        onClose={() => close()}
    />;
};
