import { Card, CardContent, Grid, Typography } from "@mui/material"
import { FormInputText } from "./FormInputText"

export function TrainingCard({ training, control, isEditing, index, isArchived, isCreateMode }) {
    return (
        <Card variant="outlined">
            <CardContent>
                <Grid container justifyContent="space-between" direction="row">
                    <Grid item>
                        <Grid container spacing={1} direction='column'>
                            <Grid item xs={12}>
                                <Typography gutterBottom component="div">
                                    {training.name}
                                </Typography>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={12}>
                        <FormInputText
                            name={`training.${index}.completedOn`}
                            control={control}
                            label="Date Completed"
                            disabled={false}
                            readOnly={(!isEditing && !isCreateMode)|| isArchived}
                            type="date"
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}