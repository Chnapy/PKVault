import { Box, Group, rem } from '@mantine/core';
import { CheckIcon } from 'lucide-react';
import React from "react";
import { Gender } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { UIGender } from '../../icon/ui-gender';
import { UIMultiSelect, type UIMultiSelectProps } from '../select/ui-multi-select';

export type UIFilterGendersProps = {
  value?: Gender[];
  onChange: (value: Gender[]) => void;
} & Omit<UIMultiSelectProps, 'value' | 'onChange' | 'controlLabel' | 'renderOption' | 'renderPill'>;

export const UIFilterGenders: React.FC<UIFilterGendersProps> = ({ value, onChange, ...rest }) => {
  const { t } = useTranslate();

  const data: UIMultiSelectProps[ 'data' ] = Object.values(Gender).map(gender => ({
    value: gender.toString(),
    label: '',
  }));

  return <UIMultiSelect
    controlLabel={t('filters.genders')}
    label={t('filters.genders')}
    data={data}
    value={value?.map(String)}
    onChange={(genders) => onChange(genders.map(Number) as Gender[])}
    pillsNoWrap
    renderOption={({ option, checked }) => {
      const gender = +option.value as Gender;

      return <Group wrap='nowrap'>
        <CheckIcon opacity={checked ? undefined : 0} height='1lh' />
        {renderGender(gender)}
      </Group>;
    }}
    renderPill={({ value }) => {
      const gender = +(value ?? '0') as Gender;

      return renderGender(gender);
    }}
    {...rest}
  />;
};

const renderGender = (gender: Gender) => gender === Gender.Genderless
  ? <Box lh={1} miw={rem(11)} ta='center' fw='bold'>—</Box>
  : <UIGender gender={gender} />;
