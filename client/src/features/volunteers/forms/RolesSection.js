import { MenuItem } from "@mui/material"
import { SelectInput } from "./SelectInput"

export function RolesSection({ control, rolesSuccess, roles, isEditing }) {
    return (
        <SelectInput
            id="selectedRoles"
            name="selectedRoles"
            control={control}
            label="Roles"
            disabled={false}
            readOnly={!isEditing}
        >
            {
                rolesSuccess && roles && roles.map(role => {
                    return <MenuItem key={role.name} value={role.name}>{role.name}</MenuItem>
                })
            }
        </SelectInput>
    )
}