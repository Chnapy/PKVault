import { InputWrapper, Stack } from '@mantine/core';
import type React from "react";
import { withErrorCatcher } from '../../error/with-error-catcher';
import { useTranslate } from '../../translate/i18n';
import type { WithControlsIconsExtraProps } from '../../ui/interaction/controls/icons/with-controls-icons';
import { UIPokedexFilters } from '../../ui/pokedex/filters/ui-pokedex-filters';
import { FilterAlpha } from './components/filter-alpha';
import { FilterCaught } from "./components/filter-caught";
import { FilterFromGames } from "./components/filter-from-games";
import { FilterGeneration } from "./components/filter-generation";
import { FilterOwned } from './components/filter-owned';
import { FilterOwnedShiny } from './components/filter-owned-shiny';
import { FilterSeen } from "./components/filter-seen";
import { FilterSpecies } from "./components/filter-species";
import { FilterTypes } from "./components/filter-types";
import { FilterViews } from './components/filter-views';

export const FiltersCard: React.FC<WithControlsIconsExtraProps> = withErrorCatcher('default', (extraProps) => {
  const { t } = useTranslate();

  return <UIPokedexFilters
    views={<FilterViews />}
    {...extraProps}
  >
    <FilterSpecies />

    <InputWrapper label={t('dex.filters.status')}>
      <Stack gap='xs'>
        <FilterSeen />
        <FilterCaught />
        <FilterOwned />
        <FilterOwnedShiny />
        <FilterAlpha />
      </Stack>
    </InputWrapper>

    <Stack gap='sm'>
      <FilterTypes />
      <FilterFromGames />
      <FilterGeneration />
    </Stack>
  </UIPokedexFilters>;
});
