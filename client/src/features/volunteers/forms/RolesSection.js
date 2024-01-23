import { MenuItem } from "@mui/material"
import { FormInputSelect } from "./FormInputSelect"

export function RolesSection({ control, rolesSuccess, roles, isEditing }) {
    return (
        <FormInputSelect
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
        </FormInputSelect>
    )
}