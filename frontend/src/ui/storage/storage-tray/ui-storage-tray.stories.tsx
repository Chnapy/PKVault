import { Box } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { UIStorageTray } from './ui-storage-tray';

const meta = {
    title: 'UI/UIStorageTray',
    component: UIStorageTray,
    parameters: {
        layout: 'padded',
    },
    decorators: [
        Story => <Box w={224}>
            <Story />
        </Box>,
    ],
} satisfies Meta<typeof UIStorageTray>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = {
    args: {
        count: 0,
        onCancel: () => void 0,
    },
};

export const MovingAttached: Story = {
    args: {
        count: 3,
        attached: true,
        onCancel: () => void 0,
    },
};
