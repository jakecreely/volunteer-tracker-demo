import { Grid, InputAdornment } from "@mui/material";
import { FormInputText } from "../../../../components/forms/FormInputText";

export function PersonalInformationSection({ control, canEdit }) {
    return (
        <Grid container spacing={2}>
            <Grid item md={6} sm={12}>
                <FormInputText
                    name="name"
                    control={control}
                    label="Name"
                    readOnly={!canEdit}
                    type="text"
                />
            </Grid>

            <Grid item md={6} sm={12}>
                <FormInputText
                    name="birthday"
                    control={control}
                    label="Birthday"
                    readOnly={!canEdit}
                    type="date"
                />
            </Grid>

            <Grid item md={6} sm={12}>
                <FormInputText
                    name="startDate"
                    control={control}
                    label="Start Date"
                    disabled={false}
                    readOnly={!canEdit}
                    type="date"
                />
            </Grid>

            <Grid item md={6} sm={12}>
                <FormInputText
                    name="breakDuration"
                    control={control}
                    label="Break Duration"
                    disabled={false}
                    readOnly={!canEdit}
                    type="number"
                    InputProps={{
                        endAdornment: <InputAdornment position="end">Days</InputAdornment>
                    }}
                />
            </Grid>
        </Grid>
    )
}