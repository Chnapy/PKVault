import { Card, Group, Title, useMatches, type BoxProps } from '@mantine/core';
import React from 'react';
import { useTranslate } from '../../../../translate/i18n';
import { UIButton, type UIButtonProps } from '../../../form/button/ui-button';

export type UIStorageFiltersPanelProps = {
    header: React.ReactNode;
    children: React.ReactNode;
};

type StickTopProps = {
    card: BoxProps;
    button: Partial<UIButtonProps>;
};
const createStickTopProps = (props: StickTopProps) => props;

export const UIStorageFiltersPanel: React.FC<UIStorageFiltersPanelProps> = ({ header, children }) => {
    const { t } = useTranslate();

    const rootRef = React.useRef<HTMLDivElement>(null);
    const [ opened, setOpened ] = React.useState(false);

    const { showContent, shouldScrollTop, fontSize, stickTopProps } = useMatches({
        base: () => ({
            showContent: true,
            shouldScrollTop: true,
            fontSize: 'sm',
            stickTopProps: createStickTopProps({
                card: {
                    style: {
                        maxHeight: '100%',
                        overflow: 'auto',
                    },
                },
                button: {
                    style: { pointerEvents: 'none' },
                },
            }),
        }),
        sm: () => ({
            showContent: opened,
            shouldScrollTop: false,
            fontSize: 'md',
            stickTopProps: createStickTopProps({
                card: {
                    style: {
                        overflow: 'initial',
                        borderTopLeftRadius: 0,
                        borderTopRightRadius: 0,
                    },
                },
                button: {
                    styles: {
                        root: {
                            borderTopLeftRadius: 0,
                            borderTopRightRadius: 0,
                        },
                    },
                },
            }),
        }),
    })();

    React.useEffect(() => {
        if (!shouldScrollTop || !rootRef.current)
            return;

        rootRef.current.scrollTo({
            left: 0,
            top: 0,
            behavior: 'instant',
        });
    }, [ shouldScrollTop ]);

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
                fz={fontSize}
                fw='normal'
                size='xs'
                w='100%'
                style={{
                    ...stickTopProps.button?.style,
                }}
                styles={{
                    ...stickTopProps.button?.styles,
                    label: {
                        flexGrow: 1,
                    },
                }}
                placement='in'
                onClick={() => setOpened(v => !v)}
            >
                <Group wrap='nowrap' style={{ flexGrow: 1 }}>
                    <Title order={5} textWrap='nowrap'>{t('filters.title')}</Title>
                    {header}
                    <Title order={5} textWrap='nowrap' ml='auto'>{t('storage.featured-data.label')}</Title>
                </Group>
            </UIButton>
        </Card.Section>

        {showContent && <Card.Section inheritPadding pt='sm' pb='md'>
            <Group justify='space-between'>
                {children}
            </Group>
        </Card.Section>}
    </Card>;
};
