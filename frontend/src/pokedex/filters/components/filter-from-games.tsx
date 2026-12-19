import React, { startTransition } from "react";
import { useSaveInfosGetAll } from '../../../data/sdk/save-infos/save-infos.gen';
import { useStaticData } from '../../../hooks/use-static-data';
import { Route } from "../../../routes/pokedex";
import { useTranslate } from '../../../translate/i18n';
import { UIFilterGames, type UIFilterGamesDataItem, type UIFilterGamesProps } from '../../../ui/form/filter-species/ui-filter-games';
import { filterIsDefined } from '../../../util/filter-is-defined';

export const FilterFromGames: React.FC = () => {
  const { t } = useTranslate();

  const navigate = Route.useNavigate();
  const currentValue = Route.useSearch({ select: (search) => search.filterFromGames }) ?? [];

  const { versions } = useStaticData();

  const saveInfosQuery = useSaveInfosGetAll();

  const data: UIFilterGamesProps[ 'data' ] = Object.fromEntries([
    [ 0, {
      id: 0,
      version: null,
      label: 'PKVault',
    } ] satisfies [ number, UIFilterGamesDataItem ],
    ...Object.values(saveInfosQuery.data?.data ?? {})
      .filter(filterIsDefined)
      .map(save => [ save.id, {
        id: save.id,
        version: save.displayedVersion,
        label: <>{versions[ save.displayedVersion ]?.name} - {save.trainerName}</>,
      } ] satisfies [ number, UIFilterGamesDataItem ])
  ]);

  return <UIFilterGames
    name='filter-game'
    controlLabel={t('filters.storages.controls-label')}
    label={t('filters.storages')}
    value={currentValue}
    data={data}
    onChange={(storages) => startTransition(() => navigate({
      search: {
        filterFromGames: storages,
      },
    }))}
  // size='xs'
  // w={140}
  />;
};
