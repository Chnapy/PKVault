import { Box, Group, Stack } from '@mantine/core';
import { ExternalLinkIcon, FileXIcon, HeartIcon } from 'lucide-react';
import type React from 'react';
import { UIAlphaIcon } from '../../icon/ui-alpha-icon';
import { UIDynaIcon } from '../../icon/ui-dyna-icon';
import { UIIconWrapper } from '../../icon/ui-icon-wrapper';
import { UINIcon } from '../../icon/ui-n-icon';
import { UIShinyIcon } from '../../icon/ui-shiny-icon';
import { UIPokedexIcons } from '../../pokedex/icons/ui-pokedex-icons';
import { UIDetailsLevel } from '../storage-details/ui-details-level';
import classes from './ui-storage-item-icons.module.css';

export type UIStorageItemIconsProps = {
    heldItem?: React.ReactNode;
    isStarter?: boolean;
    party?: number;
    isAlpha?: boolean;
    gameHasAlpha?: boolean;
    canGigantamax?: boolean;
    isShiny?: boolean;
    isN?: boolean;
    level?: number;
    nbrVariants?: number;
    hasDisabledVariant?: boolean;
    isExternal?: boolean;
    canEvolve?: boolean;
    attached?: boolean;
    needSynchronize?: boolean;
    isDuplicate?: boolean;
    attachBroken?: boolean;
    warning?: boolean;
};

export const UIStorageItemIcons: React.FC<UIStorageItemIconsProps> = ({
    heldItem, isStarter, isAlpha, gameHasAlpha, canGigantamax, isShiny, isN, level, party, nbrVariants = 0,
    hasDisabledVariant, isExternal, canEvolve, attached, needSynchronize,
    isDuplicate, attachBroken, warning,
}) => {
    return <Box className={classes.uiStorageItemIcons}>
        {heldItem && <Box pos='absolute' left={0} bottom={0}>
            {heldItem}
        </Box>}

        <Stack pos='absolute' bottom={4} right={4} align='flex-end' gap={2}>
            {isStarter && <UIIconWrapper variant='filled' color='red'>
                <HeartIcon />
            </UIIconWrapper>}

            {party !== undefined && <UIIconWrapper variant='filled' color='green'>
                {party}
            </UIIconWrapper>}

            <Stack gap='sm' align='flex-end' fw='initial'>
                <Group gap='sm' wrap='nowrap'>
                    {hasDisabledVariant && <UIIconWrapper variant='transparent' color='red'>
                        <FileXIcon />
                    </UIIconWrapper>}
                    {nbrVariants > 1 && <UIIconWrapper variant='filled' color='dark.5'>
                        {nbrVariants}
                    </UIIconWrapper>}
                    {isExternal && <UIIconWrapper variant='filled' color='dark.5'>
                        <ExternalLinkIcon />
                    </UIIconWrapper>}
                </Group>
                {level !== undefined && <UIDetailsLevel level={level} />}
            </Stack>
        </Stack>

        <Group pos='absolute' top={4} right={4} justify='flex-end' gap={2}>
            {isAlpha && <UIIconWrapper variant='transparent'>
                <UIAlphaIcon gameHasAlpha={gameHasAlpha} />
            </UIIconWrapper>}

            {isShiny && <UIIconWrapper variant='transparent'>
                <UIShinyIcon />
            </UIIconWrapper>}

            {isN && <UIIconWrapper variant='transparent'>
                <UINIcon />
            </UIIconWrapper>}

            {canGigantamax && <UIIconWrapper variant='transparent'>
                <UIDynaIcon />
            </UIIconWrapper>}

            {/* {!canMoveOutside && renderBubble(theme.bg.red, <Icon name='logout' solid forButton />)} */}

            {canEvolve && <UIPokedexIcons.Evolve size='xs' />}

            {attached && <UIPokedexIcons.Attached size='xs' needSynchronize={needSynchronize} attachBroken={attachBroken} />}

            {/* {canCreateVariant && renderBubble(theme.bg.primary, <Icon name='plus' solid forButton />)} */}

            {isDuplicate && <UIPokedexIcons.Duplicate size='xs' />}

            {warning && <UIPokedexIcons.Warn size='xs' />}
        </Group>
    </Box>;
};
