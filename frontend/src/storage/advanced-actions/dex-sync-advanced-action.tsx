import { Alert, Group, type ComboboxItem } from '@mantine/core';
import { AlertTriangleIcon, CalendarSyncIcon, CheckIcon } from 'lucide-react';
import type React from "react";
import { useForm, useWatch } from "react-hook-form";
import type { DexSyncActionInput } from '../../data/sdk/model';
import { useSaveInfosGetAll } from "../../data/sdk/save-infos/save-infos.gen";
import { useStorageDexSync } from "../../data/sdk/storage/storage.gen";
import { useStaticData } from "../../hooks/use-static-data";
import { useTranslate } from "../../translate/i18n";
import { UIMultiSelect } from '../../ui/form/select/ui-multi-select';
import { usePopover } from '../../ui/interaction/focus-controls/components/popover/hooks/use-popover';
import { UIFormCard } from '../../ui/popover/popover-card/ui-form-card';
import { UIGameImg } from '../../ui/sprite-img/ui-game-img';

export const DexSyncAdvancedAction: React.FC<{
  saveId: number;
}> = ({ saveId }) => {
  const { t } = useTranslate();

  const popover = usePopover();

  const staticData = useStaticData();

  const saveInfosQuery = useSaveInfosGetAll();
  const saveInfos = saveInfosQuery.data?.data ?? {};

  const dexSyncMutation = useStorageDexSync();

  const { handleSubmit, setValue, control } =
    useForm<DexSyncActionInput>({
      defaultValues: {
        saveIds: [ saveId ],
      },
    });

  const [ saveIds = [] ] = useWatch({ control, name: [ 'saveIds' ] });

  const onSubmit = handleSubmit(async ({ saveIds }) => {
    const result = await dexSyncMutation.mutateAsync({
      data: {
        saveIds,
      },
    });

    if (result.status >= 400) {
      return;
    }

    popover?.setOpened(false);
  });

  return <UIFormCard
    onSubmit={onSubmit}
    icon={<CalendarSyncIcon />}
    title={t('storage.box.advanced.dex-sync')}
    description={t("storage.dex-sync.description")}
    disabled={saveIds.length < 2}
    miw={350}
  >
    <UIMultiSelect
      name='saveIds'
      controlLabel={t('storage.dex-sync.controls-label')}
      label={t("storage.dex-sync.title")}
      value={saveIds.map(String)}
      onChange={value => setValue('saveIds', value.map(Number))}
      data={[
        {
          value: '0',
          label: 'PKVault',
          disabled: saveId === 0,
        },
        ...Object.values(saveInfos).map((save): ComboboxItem => ({
          value: save.id.toString(),
          label: `${staticData.versions[ save.displayedVersion ]?.name} - ${save.trainerName}`,
          // selected: saveIds.includes(save.id),
          disabled: save.id === saveId,
        })),
      ]}
      renderOption={({ option, checked }) => {
        if (!saveInfosQuery.data)
          return null;

        const saveId = +option.value;
        const save = saveInfosQuery.data.data[ saveId ];
        const name = save && staticData.versions[ save.displayedVersion ]?.name;

        return <Group wrap='nowrap'>
          <CheckIcon opacity={checked ? undefined : 0} />
          <UIGameImg
            version={save?.displayedVersion ?? null}
            size='1lh'
          />
          {save
            ? <>{name} - {save.trainerName}</>
            : 'PKVault'}
        </Group>;
      }}
      renderPill={({ value }) => {
        if (!saveInfosQuery.data || !value)
          return null;

        const saveId = +value;
        const save = saveInfosQuery.data.data[ saveId ];

        return <UIGameImg
          version={save?.displayedVersion ?? null}
          size='1lh'
        />;
      }}
      searchable
      comboboxProps={{
        withinPortal: false,
        floatingHeight: "viewport"
      }}
      floatingHeight="viewport"
    />

    <Alert variant='outline' color='orange' icon={<AlertTriangleIcon />} style={{ whiteSpace: "pre-line" }}>
      {t("storage.actions.unsafe")}
    </Alert>
  </UIFormCard>;
};
