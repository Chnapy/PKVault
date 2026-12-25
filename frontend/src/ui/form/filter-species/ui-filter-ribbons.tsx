import { Group } from '@mantine/core';
import { AwardIcon, CheckIcon } from 'lucide-react';
import React from "react";
import { useTranslate } from '../../../translate/i18n';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterRibbonsProps = {
  value?: boolean[];
  onChange: (value: boolean[]) => void;
} & Omit<UIMultiSelectProps, 'value' | 'onChange' | 'controlLabel' | 'renderOption' | 'renderPill'>;

export const UIFilterRibbons: React.FC<UIFilterRibbonsProps> = ({ value, onChange, ...rest }) => {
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
    controlLabel={t('filters.ribbons.control')}
    label={t('filters.ribbons')}
    data={data}
    value={value?.map(v => v ? 'true' : '')}
    onChange={(values) => onChange(values.map(Boolean))}
    pillsNoWrap
    renderOption={({ option, checked }) => {
      const hasRibbons = Boolean(option.value);

      return <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} height='1lh' />
        {renderRibbons(hasRibbons)}
      </Group>;
    }}
    renderPill={({ value }) => {
      const boolean = Boolean(value);

      return renderRibbons(boolean);
    }}
    {...rest}
  />;
};

const renderRibbons = (hasRibbons: boolean) => <AwardIcon
  height='1lh'
  style={{ opacity: hasRibbons ? 1 : 0.35 }}
/>;
