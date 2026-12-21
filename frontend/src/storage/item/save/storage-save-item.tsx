import React from 'react';
import { usePkmAttachState } from '../../../data/hooks/use-pkm-attach-state';
import { usePkmLegality } from '../../../data/hooks/use-pkm-legality';
import { usePkmSaveIndex } from '../../../data/hooks/use-pkm-save-index';
import { Gender } from '../../../data/sdk/model';
import { withErrorCatcher } from '../../../error/with-error-catcher';
import { useStaticData } from '../../../hooks/use-static-data';
import { Route } from '../../../routes/storage';
import { UIStorageItemIcons } from '../../../ui/storage/storage-item/ui-storage-item-icons';
import { pick } from '../../../util/pick';
import { useSelectCallback } from '../../../util/use-select-callback';
import type { MoveContainerValue } from '../../move/move-container-fns';
import { useCurrentStorage } from '../../panel/storage-panel-context';
import { StorageItem, type StorageItemProps } from '../storage-item';
import { StorageItemHeldItem } from '../storage-item-held-item';
import { StorageFeaturedData } from '../featured-data/storage-featured-data';

type StorageSaveItemProps = Pick<StorageItemProps, 'nodeId' | 'selectFromPreviousSelected' | 'disabledVisually'> & {
    saveId: number;
    pkmId: string;
};

export const StorageSaveItem: React.FC<StorageSaveItemProps> = withErrorCatcher(
    'item',
    React.memo(({ saveId, pkmId, ...rest }) => {
        const staticData = useStaticData();

        const { storageIndex, getSelected } = useCurrentStorage();
        const navigate = Route.useNavigate();

        const selected = Route.useSearch({
            select: search => {
                const value = getSelected(search.selected);
                return value?.saveId === saveId && value.id === pkmId;
            },
        });

        const savePkmsQuery = usePkmSaveIndex(saveId,
            useSelectCallback(data => {
                const pkm = data.data.byId[ pkmId ];
                if (!pkm)
                    return;

                return pick(pkm, [
                    'id', 'saveId', 'context', 'species', 'nickname', 'level', 'boxId', 'boxSlot',
                    'form', 'gender', 'contextVersion', 'heldItem',
                    'isAlpha', 'canGigantamax', 'isShiny', 'nSparkle', 'isEgg', 'isShadow', 'isStarter', 'isDuplicate', 'party',
                    'canEvolve',
                    'stats', 'eVs', 'iVs', 'version', 'ball', 'originTrainerName', 'generation', 'ribbons',
                ]);
            }, [ pkmId ])
        );

        const attachStateQuery = usePkmAttachState(saveId, pkmId);
        const { isAttached, canSynchronize, attachBroken } = attachStateQuery.data;

        const pkmLegalityQuery = usePkmLegality(pkmId, saveId);
        const pkmLegality = pkmLegalityQuery.data?.data;

        const savePkm = savePkmsQuery.data;

        const container = React.useMemo((): MoveContainerValue => ({
            type: 'save-item',
            saveId,
            boxId: savePkm?.boxId.toString() ?? '',
        }), [ saveId, savePkm?.boxId ]);

        if (!savePkm) {
            return null;
        }

        const { id, species, nickname, level, boxSlot, form, gender, contextVersion, isAlpha, canGigantamax, isShiny, nSparkle, isEgg, isShadow, canEvolve } = savePkm;

        const gameHasAlpha = staticData.versions[ contextVersion ]?.hasAlpha;

        const heldItemNode = <StorageItemHeldItem
            heldItem={savePkm.heldItem} contextVersion={contextVersion}
            container={container} slot={boxSlot} id={id}
        />;

        return <StorageItem
            id={id}
            selected={selected}
            species={species}
            container={container}
            slot={boxSlot}
            context={savePkm.context}
            form={form}
            isFemale={gender == Gender.Female}
            isEgg={isEgg}
            isShiny={isShiny}
            isShadow={isShadow}
            name={nickname}
            level={level}
            {...rest}
            onClick={() => navigate({
                search: search => {
                    const alreadySelected = search.selected
                        && !!search.selected.saveId
                        && search.selected.storage === storageIndex
                        && search.selected.id === pkmId;

                    return {
                        selected: alreadySelected
                            ? undefined
                            : {
                                storage: storageIndex,
                                saveId,
                                id: pkmId,
                            },
                    };
                },
            })}
            icons={<UIStorageItemIcons
                isAlpha={isAlpha}
                gameHasAlpha={gameHasAlpha}
                canGigantamax={canGigantamax}
                isShiny={isShiny}
                isN={nSparkle}
                isStarter={savePkm.isStarter}
                isDuplicate={savePkm.isDuplicate}
                heldItem={heldItemNode}
                warning={!!pkmLegality && !pkmLegality.isValid}
                featuredData={<StorageFeaturedData {...savePkm} />}
                party={savePkm.party >= 0 ? savePkm.party : undefined}
                canEvolve={canEvolve}
                attached={isAttached}
                needSynchronize={canSynchronize}
                attachBroken={attachBroken}
            />}
            heldItem={heldItemNode}
        />;
    }),
);
