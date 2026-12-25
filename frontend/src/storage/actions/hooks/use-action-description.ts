import { DataActionType, EntityContext, GameVersion, type DataActionPayload } from '../../../data/sdk/model';
import { getEntityContextGenerationName } from '../../../data/util/get-entity-context-generation-name';
import { useStaticData } from '../../../hooks/use-static-data';
import { useTranslate } from '../../../translate/i18n';
import { switchUtil } from '../../../util/switch-util';

export const useActionDescription = () => {
    const { t } = useTranslate();
    const staticData = useStaticData();

    return ({ type, parameters }: DataActionPayload): string => {
        return switchUtil(type, {
            [ DataActionType.MAIN_CREATE_BOX ]: () =>
                t('storage.save-actions.type.main-create-box', {
                    name: parameters[ 0 ],
                }),
            [ DataActionType.MAIN_UPDATE_BOX ]: () =>
                t('storage.save-actions.type.main-update-box', {
                    oldName: parameters[ 0 ],
                    name: parameters[ 1 ],
                }),
            [ DataActionType.MAIN_DELETE_BOX ]: () =>
                t('storage.save-actions.type.main-delete-box', {
                    name: parameters[ 0 ],
                }),
            [ DataActionType.MAIN_CREATE_PKM_VERSION ]: () =>
                t('storage.save-actions.type.create-pkm-variant', {
                    name: parameters[ 0 ],
                    generation: getEntityContextGenerationName(parameters[ 1 ] as EntityContext, true),
                }),
            [ DataActionType.MOVE_PKM ]: () =>
                t('storage.save-actions.type.move-pkm', {
                    pkmName: parameters[ 0 ],
                    sourceSave: typeof parameters[ 1 ] === 'number' ? staticData.versions[ parameters[ 1 ] ?? -1 ]?.name : t('storage.save-actions.part.storage'),
                    targetSave: typeof parameters[ 2 ] === 'number' ? staticData.versions[ parameters[ 2 ] ?? -1 ]?.name : t('storage.save-actions.part.storage'),
                    targetBoxName: parameters[ 3 ],
                    targetBoxSlot: parameters[ 4 ],
                    attached: parameters[ 5 ] ? t('storage.save-actions.part.attached') : '',
                }),
            [ DataActionType.DETACH_PKM_SAVE ]: () =>
                t('storage.save-actions.type.detach', {
                    save: typeof parameters[ 0 ] === 'number' ? staticData.versions[ parameters[ 0 ] ?? -1 ]?.name : null,
                    name: parameters[ 1 ],
                }),
            [ DataActionType.EDIT_PKM_VERSION ]: () =>
                t('storage.save-actions.type.main-edit-pkm', {
                    name: parameters[ 0 ],
                    generation: getEntityContextGenerationName(parameters[ 1 ] as EntityContext, true),
                }),
            [ DataActionType.EDIT_PKM_METADATA ]: () =>
                t('storage.save-actions.type.main-edit-pkm-metadata', {
                    name: parameters[ 0 ],
                }),
            [ DataActionType.EDIT_PKM_SAVE ]: () =>
                t('storage.save-actions.type.save-edit-pkm', {
                    save: typeof parameters[ 0 ] === 'number' ? staticData.versions[ parameters[ 0 ] ?? -1 ]?.name : null,
                    name: parameters[ 1 ],
                }),
            [ DataActionType.MOVE_ITEM ]: () =>
                t('storage.save-actions.type.move-item', {
                    itemName: staticData.getItem(parameters[ 1 ] as GameVersion, Number(parameters[ 0 ]))?.name ?? '???',
                    sourceSave: typeof parameters[ 2 ] === 'number' ? staticData.versions[ parameters[ 2 ] ?? -1 ]?.name : t('storage.save-actions.part.storage'),
                    sourcePkm: typeof parameters[ 3 ] === 'string' ? parameters[ 3 ] : '',
                    targetSave: typeof parameters[ 4 ] === 'number' ? staticData.versions[ parameters[ 4 ] ?? -1 ]?.name : t('storage.save-actions.part.storage'),
                    targetPkm: typeof parameters[ 5 ] === 'string' ? parameters[ 5 ] : '',
                }),
            [ DataActionType.SET_PKM_VERSION_MAIN ]: () =>
                t('storage.save-actions.type.main-set-pkm-main', {
                    name: parameters[ 0 ],
                    generation: getEntityContextGenerationName(parameters[ 1 ] as EntityContext, true),
                }),
            [ DataActionType.DELETE_PKM_VERSION ]: () =>
                t('storage.save-actions.type.main-delete-pkm', {
                    name: parameters[ 0 ],
                    generation: getEntityContextGenerationName(parameters[ 1 ] as EntityContext, true),
                }),
            [ DataActionType.SAVE_DELETE_PKM ]: () =>
                t('storage.save-actions.type.save-delete-pkm', {
                    save: typeof parameters[ 0 ] === 'number' ? staticData.versions[ parameters[ 0 ] ?? -1 ]?.name : null,
                    name: parameters[ 1 ],
                }),
            [ DataActionType.PKM_SYNCHRONIZE ]: () =>
                t('storage.save-actions.type.synchronize-pkm', {
                    count: parameters[ 1 ] as number,
                    save: parameters[ 0 ],
                }),
            [ DataActionType.EVOLVE_PKM ]: () =>
                t('storage.save-actions.type.evolve-pkm', {
                    save: typeof parameters[ 0 ] === 'number' ? staticData.versions[ parameters[ 0 ] ?? -1 ]?.name : t('storage.save-actions.part.storage'),
                    name: parameters[ 1 ],
                    oldSpecies: staticData.species[ Number(parameters[ 2 ] ?? -1) ]?.forms[ 9 ]?.[ 0 ]?.name,
                    newSpecies: staticData.species[ Number(parameters[ 3 ] ?? -1) ]?.forms[ 9 ]?.[ 0 ]?.name,
                }),
            [ DataActionType.MAIN_CREATE_BANK ]: () =>
                t('storage.save-actions.type.main-create-bank', {
                    name: parameters[ 0 ],
                }),
            [ DataActionType.MAIN_UPDATE_BANK ]: () =>
                t('storage.save-actions.type.main-update-bank', {
                    name: parameters[ 0 ],
                }),
            [ DataActionType.MAIN_DELETE_BANK ]: () =>
                t('storage.save-actions.type.main-delete-bank', {
                    name: parameters[ 0 ],
                }),
            [ DataActionType.SORT_PKM ]: () => t('storage.save-actions.type.sort-pkm'),
            [ DataActionType.DEX_SYNC ]: () => t('storage.save-actions.type.dex-sync'),
            [ DataActionType.DATA_NORMALIZE ]: () => [
                parameters[ 0 ] && t('storage.save-actions.type.data-normalize.1', { version: parameters[ 0 ] }),
                parameters[ 1 ] && t('storage.save-actions.type.data-normalize.2'),
            ].filter(Boolean).join(' / '),
            [ DataActionType.UPDATE_EXTERNAL_PKM ]: () =>
                t('storage.save-actions.type.update-external-pkm', {
                    addCount: Number(parameters[ 0 ]),
                    removeCount: Number(parameters[ 1 ]),
                }),
        })();
    };
};
