import { Group } from '@mantine/core';
import { CheckIcon } from 'lucide-react';
import React, { startTransition } from "react";
import { useSaveInfosGetAll } from '../../../data/sdk/save-infos/save-infos.gen';
import { useStaticData } from '../../../hooks/use-static-data';
import { Route } from "../../../routes/pokedex";
import { useTranslate } from '../../../translate/i18n';
import { UIMultiSelect } from '../../../ui/form/select/ui-multi-select';
import { UIGameImg } from '../../../ui/sprite-img/ui-game-img';
import { filterIsDefined } from '../../../util/filter-is-defined';

export const FilterFromGames: React.FC = () => {
  const { t } = useTranslate();

  const navigate = Route.useNavigate();
  const currentValue = Route.useSearch({ select: (search) => search.filterFromGames })?.map(String) ?? [];

  const { versions } = useStaticData();

  const saveInfosQuery = useSaveInfosGetAll();

  const options = [
    '0',
    ...Object.values(saveInfosQuery.data?.data ?? {})
      .filter(filterIsDefined)
      .map((save) => save.id + '')
  ];

  return <UIMultiSelect
    name='filter-game'
    controlLabel={t('dex.filters.storages.controls-label')}
    label={t('dex.filters.storages')}
    value={currentValue}
    data={options}
    onChange={(storages) => startTransition(() => navigate({
      search: {
        filterFromGames: storages.map(Number),
      },
    }))}
    renderOption={({ option, checked }) => {
      if (!saveInfosQuery.data)
        return null;

      const saveId = +option.value;
      const save = saveInfosQuery.data.data[ saveId ];
      const name = save && versions[ save.displayedVersion ]?.name;

      return <Group wrap='nowrap'>
        {checked && <CheckIcon />}
        <UIGameImg
          version={save?.displayedVersion ?? null}
          size='1lh'
        />
        {save
          ? <>{name} - {save.trainerName}</>
          : 'Iris Vault'}
      </Group>;
    }}
    renderPill={({ value }) => {
      if (!saveInfosQuery.data || !value)
        return null;

      const saveId = +value;
      const save = saveInfosQuery.data.data[ saveId ];

      return <UIGameImg
        version={save?.displayedVersion ?? null}
        size='1lh'
      />;
    }}
  // size='xs'
  // w={140}
  />;
};
