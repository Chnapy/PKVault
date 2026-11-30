import { Badge, Card, Group, SimpleGrid, Stack, Text, Tooltip } from '@mantine/core';
import { ClockIcon, FileSearchIcon, RefreshCcwIcon, UploadIcon } from 'lucide-react';
import type React from "react";
import { useFtpGetStatus, useFtpSync } from '../../data/sdk/ftp/ftp.gen';
import { FtpSyncState } from '../../data/sdk/model';
import { useSettingsGet } from '../../data/sdk/settings/settings.gen';
import { useTranslate } from '../../translate/i18n';
import { UIButton } from '../../ui/form/button/ui-button';
import { UIInputLabel } from '../../ui/form/ui-input-label';

const stateColor: Record<FtpSyncState, string> = {
    [ FtpSyncState.NEVER ]: 'gray',
    [ FtpSyncState.DOWNLOADED ]: 'teal',
    [ FtpSyncState.UP_TO_DATE ]: 'blue',
    [ FtpSyncState.UPLOADED ]: 'violet',
    [ FtpSyncState.SKIPPED_PENDING_ACTIONS ]: 'yellow',
    [ FtpSyncState.ERROR ]: 'red',
};

export const SettingsFtpLeft: React.FC = () => {
    const { t } = useTranslate();

    const settingsQuery = useSettingsGet();
    const statusQuery = useFtpGetStatus({ query: { refetchInterval: 10_000 } });
    const syncMutation = useFtpSync();

    const consoles = settingsQuery.data?.data.settingsMutable.ftP_CONSOLES ?? [];
    const statusList = statusQuery.data?.data ?? [];

    const stateLabel: Record<FtpSyncState, string> = {
        [ FtpSyncState.NEVER ]: t('settings.ftp.status.never'),
        [ FtpSyncState.DOWNLOADED ]: t('settings.ftp.status.downloaded'),
        [ FtpSyncState.UP_TO_DATE ]: t('settings.ftp.status.up-to-date'),
        [ FtpSyncState.UPLOADED ]: t('settings.ftp.status.uploaded'),
        [ FtpSyncState.SKIPPED_PENDING_ACTIONS ]: t('settings.ftp.status.skipped'),
        [ FtpSyncState.ERROR ]: t('settings.ftp.status.error'),
    };

    const hasSaves = consoles.some(console => console.enabled && console.saves.length > 0);

    return <>
        <Card>
            <SimpleGrid cols={2}>
                <UIInputLabel leftSection={<FileSearchIcon />} label={t('settings.ftp.1.label')} align='flex-start' />
                <div>{t('settings.ftp.1.description')}</div>

                <UIInputLabel leftSection={<ClockIcon />} label={t('settings.ftp.2.label')} align='flex-start' />
                <div>{t('settings.ftp.2.description')}</div>

                <UIInputLabel leftSection={<UploadIcon />} label={t('settings.ftp.3.label')} align='flex-start' />
                <div>{t('settings.ftp.3.description')}</div>
            </SimpleGrid>
        </Card>

        <Card>
            <Stack gap='sm'>
                <Group justify='space-between'>
                    <Text fw={600}>{t('settings.ftp.status.title')}</Text>

                    <Tooltip label={t('settings.ftp.sync-now.description')}>
                        <UIButton
                            name='ftp-sync-now'
                            controlLabel={t('settings.ftp.sync-now')}
                            onClick={() => syncMutation.mutateAsync({ params: { force: true } }).then(() => statusQuery.refetch())}
                            loading={syncMutation.isPending}
                            disabled={!hasSaves}
                            leftSection={<RefreshCcwIcon />}
                        >
                            {t('settings.ftp.sync-now')}
                        </UIButton>
                    </Tooltip>
                </Group>

                {!hasSaves && <Text c='dimmed'>{t('settings.ftp.empty')}</Text>}

                {consoles.filter(console => console.enabled).flatMap(console => console.saves.map(save => {
                    const status = statusList.find(s => s.consoleId === console.id && s.saveId === save.id);
                    const state = status?.state ?? FtpSyncState.NEVER;

                    return <Stack key={`${console.id}/${save.id}`} gap={2}>
                        <Group justify='space-between' wrap='nowrap'>
                            <Text truncate>
                                {console.name || console.host} · {save.label || save.localFileName}
                            </Text>
                            <Badge color={stateColor[ state ]} variant='light' style={{ flexShrink: 0 }}>
                                {stateLabel[ state ]}
                            </Badge>
                        </Group>
                        {(status?.remoteFile || status?.message) && <Text size='sm' c='dimmed' style={{ wordBreak: 'break-word' }}>
                            {status.message ?? status.remoteFile}
                            {status.date && ` · ${new Date(status.date).toLocaleTimeString()}`}
                        </Text>}
                    </Stack>;
                }))}
            </Stack>
        </Card>
    </>;
};
