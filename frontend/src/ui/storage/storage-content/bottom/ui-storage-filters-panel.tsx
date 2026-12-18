import { Card, Group, Title, type BoxProps } from '@mantine/core';
import React from 'react';
import { useTranslate } from '../../../../translate/i18n';
import { UIButton, type UIButtonProps } from '../../../form/button/ui-button';

export type UIStorageFiltersPanelProps = {
    stickTop?: boolean;
    header: React.ReactNode;
    children: React.ReactNode;
};

export const UIStorageFiltersPanel: React.FC<UIStorageFiltersPanelProps> = ({ stickTop, header, children }) => {
    const { t } = useTranslate();

    const rootRef = React.useRef<HTMLDivElement>(null);
    const [ opened, setOpened ] = React.useState(false);

    const showContent = !stickTop || opened;

    const stickTopProps = stickTop
        ? {
            card: {
                style: {
                    overflow: 'initial',
                    borderTopLeftRadius: 0,
                    borderTopRightRadius: 0,
                },
            } satisfies BoxProps,
            button: {
                styles: {
                    root: {
                        borderTopLeftRadius: 0,
                        borderTopRightRadius: 0,
                    },
                },
            } satisfies Partial<UIButtonProps>,
        }
        : {
            card: {
                style: {
                    maxHeight: '100%',
                    overflow: 'auto',
                },
            } satisfies BoxProps,
            button: {
                style: { pointerEvents: 'none' },
            } satisfies Partial<UIButtonProps>,
        };

    React.useEffect(() => {
        if (stickTop || !rootRef.current)
            return;

        rootRef.current.scrollTo({
            left: 0,
            top: 0,
            behavior: 'instant',
        });
    }, [ stickTop ]);

    return <Card
        ref={rootRef}
        withBorder={false}
        bg='teal.8' c='white'
        {...stickTopProps.card}
        style={{
            flexShrink: 0,
            marginInline: 4,
            ...stickTopProps.card.style,
        }}
    >
        <Card.Section>
            <UIButton
                name='storage-filters'
                controlLabel={t('action.select')}
                variant='filled'
                color='teal.9'
                justify='flex-start'
                fw='normal'
                size='xs'
                w='100%'
                style={{
                    ...stickTopProps.button?.style,
                }}
                styles={{
                    ...stickTopProps.button?.styles,
                }}
                placement='in'
                onClick={() => setOpened(v => !v)}
            >
                <Group wrap='nowrap'>
                    <Title order={5} textWrap='nowrap'>{t('filters.title')}</Title>
                    {header}
                </Group>
            </UIButton>
        </Card.Section>

        {showContent && <Card.Section inheritPadding pt='sm' pb='md'>
            {children}
        </Card.Section>}
    </Card>;
};
