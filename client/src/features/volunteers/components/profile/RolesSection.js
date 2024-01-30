import { MenuItem } from "@mui/material"
import { FormInputSelect } from "../../../../components/forms/FormInputSelect"

export function RolesSection({ control, roles, canEdit }) {
    if (!roles) {
        return null
    }

    return (
        <FormInputSelect
            id="selectedRoles"
            name="selectedRoles"
            control={control}
            label="Roles"
            readOnly={!canEdit}
        >
            {
                roles.map(role => {
                    return <MenuItem key={role.name} value={role.name}>{role.name}</MenuItem>
                })
            }
        </FormInputSelect>
    )
}