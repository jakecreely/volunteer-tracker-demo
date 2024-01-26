import { Alert } from "@mui/material";
import InventoryIcon from '@mui/icons-material/Inventory';

export function ArchivedBanner() {
    /* Might need some more work - want to only show once value is confirmed (e.g. submitted) */

    return (
        <Alert icon={<InventoryIcon fontSize="inherit" />} severity="info">
            This volunteer is archived. You can view their information, but you cannot edit it.
        </Alert>
    )
}