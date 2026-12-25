import { Group } from '@mantine/core';
import { CheckIcon, EyeOffIcon } from 'lucide-react';
import React from "react";
import { useTranslate } from '../../../translate/i18n';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterHiddenAbilityProps = {
  value?: boolean[];
  onChange: (value: boolean[]) => void;
} & Omit<UIMultiSelectProps, 'value' | 'onChange' | 'controlLabel' | 'renderOption' | 'renderPill'>;

export const UIFilterHiddenAbility: React.FC<UIFilterHiddenAbilityProps> = ({ value, onChange, ...rest }) => {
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
    controlLabel={t('filters.hidden-ability.control')}
    label={t('filters.hidden-ability')}
    data={data}
    value={value?.map(v => v ? 'true' : '')}
    onChange={(values) => onChange(values.map(Boolean))}
    pillsNoWrap
    renderOption={({ option, checked }) => {
      const isHidden = Boolean(option.value);

      return <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} height='1lh' />
        {renderHiddenAbility(isHidden)}
      </Group>;
    }}
    renderPill={({ value }) => {
      const boolean = Boolean(value);

      return renderHiddenAbility(boolean);
    }}
    {...rest}
  />;
};

const renderHiddenAbility = (isHidden: boolean) => <EyeOffIcon
  height='1lh'
  style={{ opacity: isHidden ? 1 : 0.35 }}
/>;
