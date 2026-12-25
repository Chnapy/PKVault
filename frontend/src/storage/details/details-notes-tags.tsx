import { Button, Group, Stack, TagsInput, Textarea } from '@mantine/core';
import { SaveIcon } from 'lucide-react';
import React from 'react';
import type { PkmVariantDTO } from '../../data/sdk/model';
import { useStorageMainEditPkmVariantMetadata } from '../../data/sdk/storage/storage.gen';
import { useTranslate } from '../../translate/i18n';

export type DetailsNotesTagsProps = {
    pkm: PkmVariantDTO;
};

export const DetailsNotesTags: React.FC<DetailsNotesTagsProps> = ({ pkm }) => {
    const { t } = useTranslate();
    const editMetadataMutation = useStorageMainEditPkmVariantMetadata();

    const [ notes, setNotes ] = React.useState(pkm.notes ?? '');
    const [ tags, setTags ] = React.useState<string[]>(pkm.tags ?? []);

    const normalizedInitialNotes = (pkm.notes ?? '').trim();
    const normalizedCurrentNotes = notes.trim();
    const initialTags = pkm.tags ?? [];
    const hasChanges =
        normalizedCurrentNotes !== normalizedInitialNotes ||
        tags.length !== initialTags.length ||
        tags.some((tag, i) => tag !== initialTags[ i ]);

    const handleSave = async () => {
        await editMetadataMutation.mutateAsync({
            data: {
                pkmVariantId: pkm.id,
                notes: normalizedCurrentNotes || null,
                tags,
            },
        });
    };

    return <Stack gap='xs'>
        <TagsInput
            label={t('details.tags.label')}
            placeholder={t('details.tags.placeholder')}
            value={tags}
            onChange={setTags}
            maxTags={20}
            splitChars={[ ',' ]}
            clearable
            size='xs'
        />
        <Textarea
            label={t('details.notes.label')}
            placeholder={t('details.notes.placeholder')}
            value={notes}
            onChange={(event) => setNotes(event.currentTarget.value)}
            maxLength={1000}
            minRows={2}
            autosize
            size='xs'
        />
        <Group justify='flex-end'>
            <Button
                size='xs'
                leftSection={<SaveIcon size={14} />}
                disabled={!hasChanges}
                loading={editMetadataMutation.isPending}
                onClick={handleSave}
            >
                {t('action.save')}
            </Button>
        </Group>
    </Stack>;
};
