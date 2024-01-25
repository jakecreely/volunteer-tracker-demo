import { Button } from "@mui/material";
import { useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";
import DeleteIcon from '@mui/icons-material/Delete';

export function DeleteVolunteerSection({ isEditing, isArchived, handleDelete }) {
    const [open, setOpen] = useState(false);

    const handleClick = () => {
        setOpen(true);
    }

    const handleClose = () => {
        setOpen(false);
    };

    const onConfirm = () => {
        console.log('Deleting volunteer')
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
                variant="outlined"
                color="warning"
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