import { Group, Image } from '@mantine/core';
import { CheckIcon } from 'lucide-react';
import React from "react";
import type { StaticDataDTOTypes } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { getTypeImg } from '../../type-item/util/get-type-img';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterTypesProps = {
  staticTypes: StaticDataDTOTypes;
  value?: number[];
  onChange: (value: number[]) => void;
} & Omit<UIMultiSelectProps, 'value' | 'onChange' | 'controlLabel' | 'renderOption' | 'renderPill'>;

export const UIFilterTypes: React.FC<UIFilterTypesProps> = ({ staticTypes, value, onChange, ...rest }) => {
  const { t } = useTranslate();

  const allTypes = Object.values(staticTypes);

  return <UIMultiSelect
    controlLabel={t('filters.types.controls-label')}
    label={t('filters.types')}
    data={allTypes.map((type) => ({
      value: type.id.toString(),
      label: type.name,
    }))}
    value={value?.map(String)}
    onChange={(types) => onChange(types.slice(types.length - 2).map(Number))}
    pillsNoWrap
    renderOption={({ option, checked }) => {
      const type = +option.value;

      return <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} height='1lh' />
        <Image src={getTypeImg(type).img} h='1lh' w='auto' bdrs='md' />
        {option.label}
      </Group>;
    }}
    renderPill={({ value }) => {
      const type = +(value ?? '0');

      return <Image src={getTypeImg(type).img} h='1lh' w='auto' bdrs='md' />;
    }}
    {...rest}
  />;
};
