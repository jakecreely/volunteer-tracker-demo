import { useState } from 'react';
import { ConfirmDialog } from '../../../../components/ConfirmDialog';
import { FormInputSwitch } from '../../../../components/forms/FormInputSwitch';

export function ArchiveSection({ control, setValue, canEdit }) {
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
                canEdit={canEdit}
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