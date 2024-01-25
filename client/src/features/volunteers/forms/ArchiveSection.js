import { useState } from 'react';
import { ConfirmDialog } from './ConfirmDialog';
import { FormInputSwitch } from './FormInputSwitch';

export function ArchiveSection({ control, isEditing, isCreateMode, setValue }) {
    const [open, setOpen] = useState(false);

    const handleSwitchToggle = (value) => {
        if (value) {
            setOpen(true);
        } else {
            setOpen(false);
        }
    }

    const handleClose = () => {
        setOpen(false);
    };

    const onConfirm = () => {
        handleClose();
    }

    const onCancel = () => {
        setValue('isArchived', false, { shouldDirty: true })
        handleClose();
    }

    return (
        <>
            <FormInputSwitch
                name="isArchived"
                control={control}
                canEdit={isEditing || isCreateMode}
                label="Archived"
                onToggle={handleSwitchToggle}
            />
            <ConfirmDialog
                title="Archiving Volunteer"
                content="Are you sure you want to archive this volunteer? When archived their information cannot be updated until they are un-archived."
                open={open}
                onConfirm={onConfirm}
                onCancel={onCancel}
            />
        </>
    );
}