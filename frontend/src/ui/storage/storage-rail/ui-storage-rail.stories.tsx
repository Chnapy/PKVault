import { Box } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import gameXImg from '../../../assets/game_icons/x.png';
import { UIStorageRail } from './ui-storage-rail';

const meta = {
    title: 'UI/UIStorageRail',
    component: UIStorageRail,
    parameters: {
        layout: 'padded',
    },
    decorators: [
        Story => <Box h={500}>
            <Story />
        </Box>,
    ],
} satisfies Meta<typeof UIStorageRail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
        title: 'Choose your storage',
        destinationLabel: 'Open as destination',
        items: [
            { id: 'irisvault', label: 'Iris Vault', imgSrc: '/logo.svg', isMain: true },
            { id: '1', label: 'X', description: 'Calem', imgSrc: gameXImg, isDestination: true },
            { id: '2', label: 'Y', description: 'Serena', imgSrc: gameXImg, hasDuplicates: true },
        ],
        onSelect: () => void 0,
        onSelectDestination: () => void 0,
    },
};

export const Moving: Story = {
    args: {
        ...Primary.args!,
        moving: true,
    } as Story[ 'args' ],
};
