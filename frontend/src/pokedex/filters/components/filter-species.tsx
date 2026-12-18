import React from "react";
import { useStaticData } from '../../../hooks/use-static-data';
import { Route } from "../../../routes/pokedex";
import { useTranslate } from '../../../translate/i18n';
import { UIFilterSpecies } from '../../../ui/form/filter-species/ui-filter-species';

export const FilterSpecies: React.FC = () => {
  const { t } = useTranslate();

  const staticData = useStaticData();

  const navigate = Route.useNavigate();
  const value = Route.useSearch({
    select: (search) => search.filterSpeciesName ?? "",
  });

  return <UIFilterSpecies
    staticSpecies={staticData.species}
    name='filter-species'
    label={t('dex.filters.species')}
    value={value}
    onChange={(value) => navigate({
      search: {
        filterSpeciesName: value,
      },
    })}
    comboboxProps={{
      position: 'right-start'
    }}
    w='100%'
  />;
};
