import { Card, Divider, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { MonitorSmartphoneIcon, PlusIcon, SaveIcon, Trash2Icon } from 'lucide-react';
import type React from "react";
import { useFieldArray, useFormContext } from 'react-hook-form';
import type { FtpConsoleDTO, FtpSaveDTO } from '../../data/sdk/model';
import { useSettingsGet } from '../../data/sdk/settings/settings.gen';
import type { SettingsFormData } from '../../pages/settings';
import { useTranslate } from '../../translate/i18n';
import { UIButton } from '../../ui/form/button/ui-button';
import { UISwitch } from '../../ui/form/switch/ui-switch';
import { UITextInput } from '../../ui/form/text-input/ui-text-input';

const createId = () => crypto.randomUUID();

const createFtpSave = (): FtpSaveDTO => ({
    id: createId(),
    label: '',
    remoteDirectory: '/',
    remotePattern: '',
    zipEntryPattern: '',
    localDirectory: './ftp-saves',
    localFileName: '',
    uploadOnSave: true,
});

const createFtpConsole = (): FtpConsoleDTO => ({
    id: createId(),
    name: '',
    host: '',
    port: 5000,
    user: '',
    password: '',
    enabled: true,
    syncIntervalMinutes: 5,
    saves: [ createFtpSave() ],
});

export const SettingsFtpRight: React.FC = () => {
    const { t } = useTranslate();

    const settingsQuery = useSettingsGet();
    const disabled = !settingsQuery.data?.data.canUpdateSettings;

    const form = useFormContext<SettingsFormData>();
    const consoles = useFieldArray({ control: form.control, name: 'ftP_CONSOLES', keyName: 'fieldKey' });

    return <>
        {consoles.fields.map((field, consoleIndex) => <Card key={field.fieldKey}>
            <Stack gap='sm'>
                <Group justify='space-between'>
                    <Group gap='xs'>
                        <MonitorSmartphoneIcon />
                        <Text fw={600}>{t('settings.ftp.console.title', { index: consoleIndex + 1 })}</Text>
                    </Group>

                    <UISwitch
                        {...form.register(`ftP_CONSOLES.${consoleIndex}.enabled`)}
                        defaultChecked={form.getValues(`ftP_CONSOLES.${consoleIndex}.enabled`)}
                        controlLabel={t('settings.ftp.console.enabled')}
                        label={t('settings.ftp.console.enabled')}
                        disabled={disabled}
                    />
                </Group>

                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing='sm' verticalSpacing='xs'>
                    <UITextInput
                        {...form.register(`ftP_CONSOLES.${consoleIndex}.name`)}
                        label={t('settings.ftp.console.name')}
                        placeholder='Switch'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`ftP_CONSOLES.${consoleIndex}.host`, { required: true })}
                        label={t('settings.ftp.console.host')}
                        placeholder='192.168.0.10'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`ftP_CONSOLES.${consoleIndex}.port`, { valueAsNumber: true })}
                        type='number'
                        label={t('settings.ftp.console.port')}
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`ftP_CONSOLES.${consoleIndex}.syncIntervalMinutes`, { valueAsNumber: true })}
                        type='number'
                        min={0}
                        label={t('settings.ftp.console.interval')}
                        description={t('settings.ftp.console.interval.description')}
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`ftP_CONSOLES.${consoleIndex}.user`)}
                        label={t('settings.ftp.console.user')}
                        description={t('settings.ftp.console.user.description')}
                        autoComplete='off'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`ftP_CONSOLES.${consoleIndex}.password`)}
                        type='password'
                        label={t('settings.ftp.console.password')}
                        autoComplete='new-password'
                        disabled={disabled}
                    />
                </SimpleGrid>

                <FtpSavesList consoleIndex={consoleIndex} disabled={disabled} />

                <Group justify='flex-end'>
                    <UIButton
                        name={`ftp-console-remove-${consoleIndex}`}
                        controlLabel={t('settings.ftp.console.remove')}
                        onClick={() => consoles.remove(consoleIndex)}
                        disabled={disabled}
                        leftSection={<Trash2Icon />}
                        color='red'
                    >
                        {t('settings.ftp.console.remove')}
                    </UIButton>
                </Group>
            </Stack>
        </Card>)}

        <Card>
            <Group justify='center'>
                <UIButton
                    name='ftp-console-add'
                    controlLabel={t('settings.ftp.console.add')}
                    onClick={() => consoles.append(createFtpConsole())}
                    disabled={disabled}
                    leftSection={<PlusIcon />}
                >
                    {t('settings.ftp.console.add')}
                </UIButton>
            </Group>
        </Card>
    </>;
};

const FtpSavesList: React.FC<{ consoleIndex: number; disabled: boolean }> = ({ consoleIndex, disabled }) => {
    const { t } = useTranslate();

    const form = useFormContext<SettingsFormData>();
    const saves = useFieldArray({ control: form.control, name: `ftP_CONSOLES.${consoleIndex}.saves`, keyName: 'fieldKey' });

    return <Stack gap='sm'>
        {saves.fields.map((field, saveIndex) => {
            const base = `ftP_CONSOLES.${consoleIndex}.saves.${saveIndex}` as const;

            return <Stack key={field.fieldKey} gap='xs'>
                <Divider
                    label={<Group gap={6}><SaveIcon size={14} />{t('settings.ftp.save.title', { index: saveIndex + 1 })}</Group>}
                    labelPosition='left'
                />

                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing='sm' verticalSpacing='xs'>
                    <UITextInput
                        {...form.register(`${base}.label`)}
                        label={t('settings.ftp.save.label')}
                        placeholder='Pokémon Scarlet'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`${base}.remoteDirectory`)}
                        label={t('settings.ftp.save.remote-dir')}
                        placeholder='/JKSV/Pokemon Scarlet'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`${base}.remotePattern`, { required: true })}
                        label={t('settings.ftp.save.remote-pattern')}
                        description={t('settings.ftp.save.remote-pattern.description')}
                        placeholder='Gus - *.zip'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`${base}.zipEntryPattern`)}
                        label={t('settings.ftp.save.zip-entry')}
                        description={t('settings.ftp.save.zip-entry.description')}
                        placeholder='main'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`${base}.localDirectory`, { required: true })}
                        label={t('settings.ftp.save.local-dir')}
                        description={t('settings.ftp.save.local-dir.description')}
                        placeholder='C:/Saves/Switch'
                        disabled={disabled}
                    />
                    <UITextInput
                        {...form.register(`${base}.localFileName`, { required: true })}
                        label={t('settings.ftp.save.local-name')}
                        description={t('settings.ftp.save.local-name.description')}
                        placeholder='scarlet.sav'
                        disabled={disabled}
                    />
                </SimpleGrid>

                <Group justify='space-between'>
                    <UISwitch
                        {...form.register(`${base}.uploadOnSave`)}
                        defaultChecked={form.getValues(`${base}.uploadOnSave`)}
                        controlLabel={t('settings.ftp.save.upload-on-save')}
                        label={t('settings.ftp.save.upload-on-save')}
                        disabled={disabled}
                    />

                    <UIButton
                        name={`ftp-save-remove-${consoleIndex}-${saveIndex}`}
                        controlLabel={t('settings.ftp.save.remove')}
                        onClick={() => saves.remove(saveIndex)}
                        disabled={disabled}
                        leftSection={<Trash2Icon />}
                        variant='subtle'
                        color='red'
                    >
                        {t('settings.ftp.save.remove')}
                    </UIButton>
                </Group>
            </Stack>;
        })}

        <Group>
            <UIButton
                name={`ftp-save-add-${consoleIndex}`}
                controlLabel={t('settings.ftp.save.add')}
                onClick={() => saves.append(createFtpSave())}
                disabled={disabled}
                leftSection={<PlusIcon />}
                variant='subtle'
            >
                {t('settings.ftp.save.add')}
            </UIButton>
        </Group>
    </Stack>;
};
