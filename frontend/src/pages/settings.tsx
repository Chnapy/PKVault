import { Center, Group } from '@mantine/core';
import { SaveIcon } from 'lucide-react';
import React from "react";
import { FormProvider, useForm } from 'react-hook-form';
import type { SettingsMutableDTO } from '../data/sdk/model';
import { useFtpSync } from '../data/sdk/ftp/ftp.gen';
import { useSettingsEdit, useSettingsGet } from '../data/sdk/settings/settings.gen';
import { withErrorCatcher } from '../error/with-error-catcher';
import { Route } from '../routes/settings';
import { SettingsAboutLeft } from '../settings/about/settings-about-left';
import { SettingsAboutRight } from '../settings/about/settings-about-right';
import { SettingsBackupLeft } from '../settings/backup/settings-backup-left';
import { SettingsBackupRight } from '../settings/backup/settings-backup-right';
import { SettingsExternalLeft } from '../settings/external/settings-external-left';
import { SettingsExternalRight } from '../settings/external/settings-external-right';
import { SettingsFtpLeft } from '../settings/ftp/settings-ftp-left';
import { SettingsFtpRight } from '../settings/ftp/settings-ftp-right';
import { SettingsMainLeft } from '../settings/main/settings-main-left';
import { SettingsMainRight } from '../settings/main/settings-main-right';
import { useTranslate } from '../translate/i18n';
import { UIButton } from '../ui/form/button/ui-button';
import { UISettingsContent } from '../ui/settings/ui-settings-content';
import { switchUtil } from '../util/switch-util';

export type SettingsFormData = Omit<SettingsMutableDTO, 'savE_GLOBS' | 'pkM_EXTERNAL_GLOBS' | 'ftP_CONSOLES'> & {
  savE_GLOBS: string;
  pkM_EXTERNAL_GLOBS: string;
  ftP_CONSOLES: NonNullable<SettingsMutableDTO[ 'ftP_CONSOLES' ]>;
};

const settingsToFormData = (settingsMutable: SettingsMutableDTO): SettingsFormData => ({
  ...settingsMutable,
  savE_GLOBS: settingsMutable.savE_GLOBS.join('\n'),
  pkM_EXTERNAL_GLOBS: settingsMutable.pkM_EXTERNAL_GLOBS?.join('\n') ?? '',
  ftP_CONSOLES: settingsMutable.ftP_CONSOLES ?? [],
});

export const SettingsPage: React.FC = withErrorCatcher('default', () => {
  console.log('page settings');

  const { t } = useTranslate();

  const subMenu = Route.useSearch({ select: search => search.subMenu ?? 'main' });

  // const storageHistoryValue = HistoryContext.useValue()[ '/storage' ];

  // const desktopMessage = useDesktopMessage();

  const settingsQuery = useSettingsGet();
  const settingsMutation = useSettingsEdit();
  const ftpSyncMutation = useFtpSync();

  const settings = settingsQuery.data?.data;
  const settingsMutable = settings?.settingsMutable;

  const defaultValue = React.useMemo((): SettingsFormData | undefined => settingsMutable
    && settingsToFormData(settingsMutable), [ settingsMutable ]);

  const form = useForm<SettingsFormData>({
    defaultValues: defaultValue,
  });

  if (!settingsMutable) {
    return null;
  }

  const submit = form.handleSubmit(async (data) => {
    const result = await settingsMutation.mutateAsync({
      data: {
        ...data,
        savE_GLOBS: data.savE_GLOBS.split('\n').map(value => value.trim()).filter(Boolean),
        pkM_EXTERNAL_GLOBS: data.pkM_EXTERNAL_GLOBS.split('\n').map(value => value.trim()).filter(Boolean),
        ftP_CONSOLES: data.ftP_CONSOLES.map(console => ({
          ...console,
          host: console.host.trim(),
          port: Number.isFinite(console.port) ? console.port : 21,
          syncIntervalMinutes: Number.isFinite(console.syncIntervalMinutes) ? Math.max(0, console.syncIntervalMinutes) : 0,
          saves: console.saves.map(save => ({
            ...save,
            remoteDirectory: save.remoteDirectory.trim() || '/',
            remotePattern: save.remotePattern.trim(),
            zipEntryPattern: save.zipEntryPattern?.trim() || undefined,
            localDirectory: save.localDirectory.trim(),
            localFileName: save.localFileName.trim(),
          })),
        })),
      },
    });

    // fetch the console saves right away when the FTP setup changed
    const ftpChanged = JSON.stringify(defaultValue?.ftP_CONSOLES ?? []) !== JSON.stringify(data.ftP_CONSOLES);
    if (ftpChanged && data.ftP_CONSOLES.length > 0)
      await ftpSyncMutation.mutateAsync({ params: { force: true } });

    const nextSettingsMutable = result.data.settings?.settingsMutable;
    if (nextSettingsMutable)
      form.reset(settingsToFormData(nextSettingsMutable), { keepDefaultValues: false });
  });

  const { left, right } = switchUtil(subMenu, {
    main: () => ({
      left: <SettingsMainLeft />,
      right: <SettingsMainRight />,
    }),
    "external-pkms": () => ({
      left: <SettingsExternalLeft />,
      right: <SettingsExternalRight />,
    }),
    ftp: () => ({
      left: <SettingsFtpLeft />,
      right: <SettingsFtpRight />,
    }),
    backups: () => ({
      left: <SettingsBackupLeft />,
      right: <SettingsBackupRight />,
    }),
    about: () => ({
      left: <SettingsAboutLeft />,
      right: <SettingsAboutRight />,
    }),
  })();

  return <FormProvider {...form}>
    <UISettingsContent
      key={subMenu}
      onSubmit={submit}
      left={left}
      right={right}
      bottom={subMenu !== 'about' && <Center>
            <Group wrap='nowrap'>
              <UIButton
                name='cancel'
                controlLabel={t('action.cancel')}
                onClick={() => form.reset(defaultValue)}
                disabled={!form.formState.isDirty}
              >
                {t('action.cancel')}
              </UIButton>

              <UIButton
                name='submit'
                controlLabel={t('action.submit')}
                type='submit'
                variant='filled'
                leftSection={<SaveIcon />}
                loading={settingsMutation.isPending || ftpSyncMutation.isPending}
                disabled={settings?.demoMode || !form.formState.isDirty}
              >
                {t('action.submit')}
              </UIButton>
            </Group>
      </Center>}
    />
  </FormProvider>;
});
