import { Group, Stack, TagsInput, Textarea } from '@mantine/core';
import { SaveIcon } from 'lucide-react';
import React from 'react';
import type { PkmVariantDTO } from '../../data/sdk/model';
import { useStorageMainEditPkmVariantMetadata } from '../../data/sdk/storage/storage.gen';
import { useTranslate } from '../../translate/i18n';
import { UIButton } from '../../ui/form/button/ui-button';

const MAX_NOTES_LENGTH = 200;
const MAX_TAGS_COUNT = 8;
const MAX_TAG_LENGTH = 16;

export type DetailsNotesTagsProps = {
    pkm: PkmVariantDTO;
};

type MetadataDraft = {
    pkmId: string;
    notes: string;
    tags: string[];
};

export const DetailsNotesTags: React.FC<DetailsNotesTagsProps> = ({ pkm }) => {
    const { t } = useTranslate();
    const editMetadataMutation = useStorageMainEditPkmVariantMetadata();

    const [ draft, setDraft ] = React.useState<MetadataDraft | null>(null);

    const activeDraft = draft?.pkmId === pkm.id ? draft : null;
    const notes = activeDraft ? activeDraft.notes : pkm.notes;
    const tags = activeDraft ? activeDraft.tags : pkm.tags;

    const updateNotes = (nextNotes: string) => {
        setDraft({
            pkmId: pkm.id,
            notes: nextNotes.slice(0, MAX_NOTES_LENGTH),
            tags,
        });
    };

    const updateTags = (nextTags: string[]) => {
        const cropped = nextTags
            .map((tag) => tag.trim().slice(0, MAX_TAG_LENGTH))
            .filter(Boolean);
        setDraft({
            pkmId: pkm.id,
            notes,
            tags: [ ...new Set(cropped) ].slice(0, MAX_TAGS_COUNT),
        });
    };

    const normalizedInitialNotes = pkm.notes.trim();
    const normalizedCurrentNotes = notes.trim();
    const hasChanges =
        normalizedCurrentNotes !== normalizedInitialNotes ||
        tags.length !== pkm.tags.length ||
        tags.some((tag, i) => tag !== pkm.tags[ i ]);

    const handleSave = async () => {
        await editMetadataMutation.mutateAsync({
            data: {
                pkmVariantId: pkm.id,
                notes: normalizedCurrentNotes,
                tags,
            },
        });
        setDraft(null);
    };

    return <Stack gap='md'>
        <TagsInput
            label={t('details.tags.label')}
            placeholder={t('details.tags.placeholder')}
            value={tags}
            onChange={updateTags}
            maxTags={MAX_TAGS_COUNT}
            splitChars={[ ',' ]}
            clearable
            size='sm'
        />
        <Textarea
            label={t('details.notes.label')}
            placeholder={t('details.notes.placeholder')}
            value={notes}
            onChange={(event) => updateNotes(event.currentTarget.value)}
            maxLength={MAX_NOTES_LENGTH}
            minRows={3}
            maxRows={6}
            autosize
            size='sm'
        />
        <Group justify='flex-end'>
            <UIButton
                name='save-pkm-metadata'
                controlLabel={t('action.save')}
                size='compact-md'
                leftSection={<SaveIcon size={14} />}
                disabled={!hasChanges}
                loading={editMetadataMutation.isPending}
                onClick={handleSave}
            >
                {t('action.save')}
            </UIButton>
        </Group>
    </Stack>;
};
