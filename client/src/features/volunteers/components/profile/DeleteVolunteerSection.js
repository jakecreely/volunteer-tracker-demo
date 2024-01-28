import { Button } from "@mui/material";
import { useState } from "react";
import DeleteIcon from '@mui/icons-material/Delete';
import { ConfirmDialog } from "../../../../components/ConfirmDialog";

export function DeleteVolunteerSection({ isEditing, isArchived, handleDelete }) {
    const [open, setOpen] = useState(false);

    const handleClick = () => {
        setOpen(true);
    }

    const handleClose = () => {
        setOpen(false);
    };

    const onConfirm = () => {
        if (handleDelete) {
            handleDelete()
        }
        handleClose();
    }

    const onCancel = () => {
        handleClose();
    }

    const onClose = () => {
        handleClose();
    }

    return (
        <>
            {(isEditing && isArchived) && <Button
                variant="contained"
                color="error"
                type='button'
                onClick={handleClick}
                startIcon={<DeleteIcon />}
            >
                Delete Volunteer
            </Button>}
            <ConfirmDialog
                title={"Deleting Volunteer"}
                content="Are you sure you want to permenently delete this volunteer? This action cannot be undone."
                open={open}
                onConfirm={onConfirm}
                onCancel={onCancel}
                onClose={onClose}
            />
        </>
    )
}