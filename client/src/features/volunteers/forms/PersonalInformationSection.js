import { Grid, InputAdornment } from "@mui/material";
import { FormInputText } from "./FormInputText";

export function PersonalInformationSection({ control, isEditing, isArchived, isCreateMode }) {
    return (
        <Grid container spacing={2}>
            <Grid item md={6} sm={12}>
                <FormInputText
                    name="name"
                    control={control}
                    label="Name"
                    readOnly={(!isEditing && !isCreateMode) || isArchived}
                    type="text"
                />
            </Grid>

            <Grid item md={6} sm={12}>
                <FormInputText
                    name="birthday"
                    control={control}
                    label="Birthday"
                    readOnly={(!isEditing && !isCreateMode) || isArchived}
                    type="date"
                />
            </Grid>

            <Grid item md={6} sm={12}>
                <FormInputText
                    name="startDate"
                    control={control}
                    label="Start Date"
                    disabled={false}
                    readOnly={(!isEditing && !isCreateMode) || isArchived}
                    type="date"
                />
            </Grid>

            <Grid item md={6} sm={12}>
                <FormInputText
                    name="breakDuration"
                    control={control}
                    label="Break Duration"
                    disabled={false}
                    readOnly={(!isEditing && !isCreateMode) || isArchived}
                    type="number"
                    InputProps={{
                        endAdornment: <InputAdornment position="end">Days</InputAdornment>
                    }}
                />
            </Grid>
        </Grid>
    )
}