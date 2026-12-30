import { Group } from '@mantine/core';
import { CheckIcon } from 'lucide-react';
import React from "react";
import type { StaticDataDTONatures } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterNaturesProps = {
  staticNatures: StaticDataDTONatures;
  value?: number[];
  onChange: (value: number[]) => void;
} & Omit<UIMultiSelectProps, 'value' | 'onChange' | 'controlLabel' | 'renderOption' | 'renderPill'>;

export const UIFilterNatures: React.FC<UIFilterNaturesProps> = ({ staticNatures, value, onChange, ...rest }) => {
  const { t } = useTranslate();

  const allNatures = Object.values(staticNatures).filter((nature) => !!nature.name);

  return <UIMultiSelect
    controlLabel={t('details.nature')}
    label={t('details.nature')}
    data={allNatures.map((nature) => ({
      value: nature.id.toString(),
      label: nature.name,
    }))}
    value={value?.map(String)}
    onChange={(natures) => onChange(natures.map(Number))}
    pillsNoWrap
    renderOption={({ option, checked }) => (
      <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} height='1lh' />
        {option.label}
      </Group>
    )}
    renderPill={({ value }) => {
      const nature = +(value ?? '0');
      return staticNatures[ nature ]?.name ?? value;
    }}
    {...rest}
  />;
};
