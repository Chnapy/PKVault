import { type ComboboxItemGroup } from '@mantine/core';
import React, { startTransition } from "react";
import { GameVersion, type StaticDataDTOVersions } from '../../../data/sdk/model';
import { useTranslate } from '../../../translate/i18n';
import { UIFilterGames, type UIFilterGamesDataItem, type UIFilterGamesProps } from './ui-filter-games';

export type UIFilterOriginGameProps = Omit<UIFilterGamesProps, 'controlLabel' | 'label' | 'data' | 'groups'> & {
    staticVersions: StaticDataDTOVersions;
};

export const UIFilterOriginGame: React.FC<UIFilterOriginGameProps> = ({ staticVersions, value: searchValue, onChange, ...rest }) => {
    const { t } = useTranslate();

    const allVersions = React.useMemo(() => Object.values(staticVersions)
        .filter(version => version.isGameVersion && version.name)
        .map(version => [ version.id as GameVersion, version.name ] as const),
        [ staticVersions ]);

    const timeoutRef = React.useRef<NodeJS.Timeout>(null);

    const [ value, setValue ] = React.useState(searchValue ?? []);

    const data = Object.fromEntries(
        allVersions.map(([ version, name ]): [ GameVersion, UIFilterGamesDataItem ] => [ version, {
            id: version,
            version,
            label: name,
        } ])
    );

    const groups = [ ...new Set(allVersions.map(([ version ]) => staticVersions[ version ]!.generation)) ]
        .sort().map((generation): ComboboxItemGroup<number> => ({
            group: `G${generation}`,
            items: allVersions
                .map(([ version ]) => version)
                .filter(version => staticVersions[ version ]!.generation === generation)
        }));

    return <UIFilterGames
        controlLabel={t('details.origin')}
        label={t('details.origin')}
        value={value}
        onChange={(value) => {
            setValue(value);

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                startTransition(() => onChange?.(value));
            }, 500);
        }}
        data={data}
        groups={groups}
        limit={Infinity}
        selectFirstOptionOnChange
        clearable
        {...rest}
        comboboxProps={{
            position: 'right-start',
            ...rest.comboboxProps,
        }}
    />;
};
