import { Group, type ComboboxItemGroup } from '@mantine/core';
import { CheckIcon } from 'lucide-react';
import React from "react";
import type { GameVersion } from '../../../data/sdk/model';
import { UIGameImg } from '../../sprite-img/ui-game-img';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterGamesDataItem = {
  id: number;
  version: GameVersion | null;
  label: React.ReactNode;
};

export type UIFilterGamesProps = Omit<UIMultiSelectProps, 'value' | 'data' | 'onChange' | 'renderOption' | 'renderPill'> & {
  data: Record<number, UIFilterGamesDataItem>;
  groups?: ComboboxItemGroup<number>[];
  value?: number[];
  onChange: (value: number[]) => void;
};

export const UIFilterGames: React.FC<UIFilterGamesProps> = ({ data, groups, value, onChange, ...rest }) => {
  const options = groups
    ? groups.map((group): ComboboxItemGroup<string> => ({
      ...group,
      items: group.items.map(String),
    }))
    : Object.values(data).map(game => game.id.toString());

  return <UIMultiSelect
    value={value?.map(String)}
    data={options}
    onChange={(storages) => onChange(storages.map(Number))}
    renderOption={({ option, checked }) => {
      const id = +option.value;
      const game = data[ id ];
      if (!game)
        return null;

      return <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} />
        <UIGameImg
          version={game.version}
          size='1lh'
        />
        {game.label}
      </Group>;
    }}
    renderPill={({ value }) => {
      if (!value)
        return null;

      const id = +value;
      const game = data[ id ];
      if (!game)
        return null;

      return <UIGameImg
        version={game.version}
        size='1lh'
      />;
    }}
    {...rest}
  />;
};
