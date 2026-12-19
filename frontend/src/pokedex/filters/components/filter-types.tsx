import React, { startTransition } from "react";
import { useStaticData } from '../../../hooks/use-static-data';
import { Route } from "../../../routes/pokedex";
import { UIFilterTypes } from '../../../ui/form/filter-species/ui-filter-types';

export const FilterTypes: React.FC = () => {
  const navigate = Route.useNavigate();
  const searchValue = Route.useSearch({ select: (search) => search.filterTypes }) ?? [];

  const staticData = useStaticData();

  return <UIFilterTypes
    name='filter-type'
    staticTypes={staticData.types}
    value={searchValue}
    valueLimit={2}
    onChange={(types) => startTransition(() => navigate({
      search: {
        filterTypes: types,
      },
    }))}
    style={{ flexGrow: 1 }}
  />;
};
