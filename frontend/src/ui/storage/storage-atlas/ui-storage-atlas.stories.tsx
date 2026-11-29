import { Box } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { UIStorageAtlas, type UIStorageAtlasBox } from './ui-storage-atlas';

const getBox = (id: number, count: number): UIStorageAtlasBox => ({
    id: id.toString(),
    name: `Box ${id}`,
    count,
    slotCount: 30,
    slots: Array.from({ length: 30 }, (_, key) => ({ key })),
});

const meta = {
    title: 'UI/UIStorageAtlas',
    component: UIStorageAtlas,
    parameters: {
        layout: 'padded',
    },
    decorators: [
        Story => <Box h={600}>
            <Story />
        </Box>,
    ],
} satisfies Meta<typeof UIStorageAtlas>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
        storageName: 'Iris Vault',
        search: '',
        onSearchChange: () => void 0,
        filters: [
            { id: 'all', label: 'All' },
            { id: 'shiny', label: 'Shiny' },
        ],
        filter: 'all',
        onFilterChange: () => void 0,
        spriteSize: 0.5,
        boxes: [ getBox(1, 30), getBox(2, 12), getBox(3, 0), getBox(4, 5) ],
        onOpenBox: () => void 0,
        onClose: () => void 0,
    },
};

export const NoMatch: Story = {
    args: {
        ...Primary.args!,
        search: 'mew',
        matchCount: 0,
        boxes: [],
    } as Story[ 'args' ],
};
