import { Group } from '@mantine/core';
import type React from 'react';
import { storageFeaturedDataOptions, useFeaturedDataKey, type FeaturedDataProps } from './storage-featured-data-options';

type StorageFeaturedDataProps = FeaturedDataProps;

export const StorageFeaturedData: React.FC<StorageFeaturedDataProps> = ({
    ...pkm
}) => {
    const [ featuredDataKey ] = useFeaturedDataKey();

    const option = storageFeaturedDataOptions.find(o => o.key === featuredDataKey);

    return <Group mih='1rem' align='center' justify='flex-end'>
        {option && <option.Component {...pkm} />}
    </Group>;
};
