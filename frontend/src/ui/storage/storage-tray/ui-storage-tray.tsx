import { Badge, Group, Text } from '@mantine/core';
import { LinkIcon, XIcon } from 'lucide-react';
import type React from 'react';
import { useTranslate } from '../../../translate/i18n';
import { UIButton } from '../../form/button/ui-button';
import { UISpriteSizeWrapper } from '../../sprite-img/ui-sprite-size-wrapper';
import classes from './ui-storage-tray.module.css';

export type UIStorageTrayProps = {
    /** Number of entities being moved, zero when idle. */
    count: number;
    attached?: boolean;
    sprites?: React.ReactNode;
    onCancel: () => void;
};

export const UIStorageTray: React.FC<UIStorageTrayProps> = ({ count, attached, sprites, onCancel }) => {
    const { t } = useTranslate();

    return <div className={classes.uiStorageTray} role='status'>
        <Group justify='space-between' wrap='nowrap'>
            <Text fw={600}>
                {count > 0
                    ? t('storage.tray.title', { amount: count })
                    : t('storage.tray.empty-title')}
            </Text>
            {attached && <Badge leftSection={<LinkIcon />}>{t('storage.tray.attached')}</Badge>}
        </Group>

        {count > 0 && sprites && <UISpriteSizeWrapper
            component='div'
            speciesSize={0.55}
            itemSize={1}
            className={classes.sprites}
        >
            {sprites}
        </UISpriteSizeWrapper>}

        <Text size='xs'>
            {count > 0
                ? t('storage.tray.moving-hint')
                : t('storage.tray.idle-hint')}
        </Text>

        {count > 0 && <UIButton
            name='tray-cancel'
            controlLabel={t('storage.actions.cancel-move')}
            onClick={onCancel}
            size='compact-sm'
            leftSection={<XIcon />}
            w='100%'
        >
            {t('storage.actions.cancel-move')}
        </UIButton>}
    </div>;
};
