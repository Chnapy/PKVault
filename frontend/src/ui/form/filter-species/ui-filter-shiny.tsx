import { Group } from '@mantine/core';
import { CheckIcon } from 'lucide-react';
import React from "react";
import { useTranslate } from '../../../translate/i18n';
import { UIShinyIcon } from '../../icon/ui-shiny-icon';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterShinyProps = {
  value?: boolean[];
  onChange: (value: boolean[]) => void;
} & Omit<UIMultiSelectProps, 'value' | 'onChange' | 'controlLabel' | 'renderOption' | 'renderPill'>;

export const UIFilterShiny: React.FC<UIFilterShinyProps> = ({ value, onChange, ...rest }) => {
  const { t } = useTranslate();

  const data: UIMultiSelectProps[ 'data' ] = [
    {
      value: 'true',
      label: '',
    },
    {
      value: '',
      label: '',
    },
  ];

  return <UIMultiSelect
    controlLabel={t('filters.shiny.control')}
    label={t('filters.shiny')}
    data={data}
    value={value?.map(v => v ? 'true' : '')}
    onChange={(values) => onChange(values.map(Boolean))}
    pillsNoWrap
    renderOption={({ option, checked }) => {
      const shiny = Boolean(option.value);

      return <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} height='1lh' />
        {renderShiny(shiny)}
      </Group>;
    }}
    renderPill={({ value }) => {
      const boolean = Boolean(value);

      return renderShiny(boolean);
    }}
    {...rest}
  />;
};

const renderShiny = (shiny: boolean) => <UIShinyIcon disabled={!shiny} />;
