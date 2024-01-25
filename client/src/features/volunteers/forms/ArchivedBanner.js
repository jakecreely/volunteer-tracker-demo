import { Alert } from "@mui/material";
import InventoryIcon from '@mui/icons-material/Inventory';

export function ArchivedBanner(props) {
    return (
        <Alert icon={<InventoryIcon fontSize="inherit" />} severity="info">
            This volunteer is archived. You can view their information, but you cannot edit it.
        </Alert>
    )
}