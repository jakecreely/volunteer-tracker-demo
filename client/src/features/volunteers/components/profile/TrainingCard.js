import { Card, CardContent, Grid, Typography } from "@mui/material"
import { FormInputText } from "../../../../components/forms/FormInputText"

export function TrainingCard({ training, control, index, canEdit, daysOverdue }) {
    return (
        <Card variant="outlined">
            <CardContent>
                <Grid container justifyContent="space-between" direction="row">
                    <Grid item>
                        <Grid container spacing={1} direction='column'>
                            <Grid item>
                                <Typography gutterBottom component="div">
                                    {training.name}
                                </Typography>
                            </Grid>
                            {daysOverdue && <Grid item>
                                <Typography variant="caption" color="error">
                                    Overdue by {daysOverdue} days
                                </Typography>
                            </Grid>}
                        </Grid>
                    </Grid>
                    <Grid item>
                        <FormInputText
                            name={`training.${index}.completedOn`}
                            control={control}
                            label="Date Completed"
                            readOnly={!canEdit}
                            type="date"
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}