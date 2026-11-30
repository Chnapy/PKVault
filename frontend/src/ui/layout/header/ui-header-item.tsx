import { Text } from '@mantine/core';
import { Link, useLocation } from '@tanstack/react-router';
import React from "react";
import { HistoryContext } from '../../../context/history-context';
import { type FileRouteTypes } from "../../../routeTree.gen";
import { useTranslate } from '../../../translate/i18n';
import { UIButton, type UIButtonProps } from '../../form/button/ui-button';
import { WithControlsIcons } from '../../interaction/controls/icons/with-controls-icons';
import { getSelectControl } from '../../interaction/focus-controls/common-controls/select-controls';
import { useFocusControls } from '../../interaction/focus-controls/use-focus-controls';
import classes from './ui-header.module.css';

export type UIHeaderItemProps = Pick<UIButtonProps, 'leftSection' | 'noLabelMobileScreen' | 'children'> & {
  id: string;
  to?: FileRouteTypes[ "to" ];
  search?: Record<string, unknown>;
  label: string;
  selected?: boolean;
};

export const UIHeaderItem: React.FC<UIHeaderItemProps> = ({
  id,
  to,
  search: defaultSearch,
  label,
  selected,
  leftSection,
  noLabelMobileScreen,
  children,
}) => {
  const { t } = useTranslate();

  const location = useLocation();

  const historyContext = HistoryContext.useValue();
  const historyValue = to ? historyContext[ to ] : {
    to: location.pathname as never,
    search: location.search,
  } satisfies typeof historyContext[ keyof typeof historyContext ];
  const search = { ...defaultSearch, ...historyValue?.search };

  const { focusProps, controlProps, controlIcons } = useFocusControls({
    scopeNodeId: id,
    controls: [
      getSelectControl({
        label: t('action.select'),
      }),
    ],
  });

  return <WithControlsIcons placement='out' icons={controlIcons('open')}
    my={2}
    style={{ flexShrink: 0 }}
  >
    <UIButton
      component={Link}
      to={to!}
      search={(oldSearch) => {
        // remove all search params
        const clearedSearch = Object.fromEntries(Object.keys(oldSearch).map(key => [ key, undefined ]));

        return {
          ...clearedSearch,
          ...search,
        } as never;
      }}
      name={id}
      controlLabel={label}
      variant={selected ? 'filled' : 'subtle'}
      color={selected ? 'primary.6' : 'gray.0'}
      size='compact-sm'
      h={30}
      radius='xl'
      className={classes.navItem}
      {...focusProps}
      {...controlProps('open')}
      style={{ pointerEvents: selected ? 'none' : undefined }}
      px={{ base: 'xs', sm: 'md' }}
      leftSection={leftSection}
      noLabelMobileScreen={noLabelMobileScreen}
    >
      <Text fw={600} fz='sm'>
        {children}
      </Text>
    </UIButton>
  </WithControlsIcons>;
};
