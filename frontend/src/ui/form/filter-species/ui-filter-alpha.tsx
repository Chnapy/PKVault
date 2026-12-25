import { Group } from '@mantine/core';
import { CheckIcon } from 'lucide-react';
import React from "react";
import { useTranslate } from '../../../translate/i18n';
import { UIAlphaIcon } from '../../icon/ui-alpha-icon';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterAlphaProps = {
  value?: boolean[];
  onChange: (value: boolean[]) => void;
} & Omit<UIMultiSelectProps, 'value' | 'onChange' | 'controlLabel' | 'renderOption' | 'renderPill'>;

export const UIFilterAlpha: React.FC<UIFilterAlphaProps> = ({ value, onChange, ...rest }) => {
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
    controlLabel={t('filters.alpha.control')}
    label={t('filters.alpha.control')}
    data={data}
    value={value?.map(v => v ? 'true' : '')}
    onChange={(values) => onChange(values.map(Boolean))}
    pillsNoWrap
    renderOption={({ option, checked }) => {
      const alpha = Boolean(option.value);

      return <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} height='1lh' />
        {renderAlpha(alpha)}
      </Group>;
    }}
    renderPill={({ value }) => {
      const boolean = Boolean(value);

      return renderAlpha(boolean);
    }}
    {...rest}
  />;
};

const renderAlpha = (alpha: boolean) => <UIAlphaIcon gameHasAlpha={alpha} />;
