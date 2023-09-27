import { Card, CardContent, Checkbox, FormControlLabel, Grid, TextField, Typography } from "@mui/material"

export function TrainingCard(props) {

    const moment = require('moment');

    const getPropsBasedOnEditValue = (edit) => {
        if (edit) {
            return {
                onChange: (e) => props.handleTrainingChange(e),
                required: true
            }
        } else {
            return {
                inputProps: { readOnly: true }
            }
        }
    }


    return (
        <Card variant="outlined">
            <CardContent>
                <Grid container justifyContent="space-between" direction="row">
                    <Grid item>
                        <Typography gutterBottom component="div">
                            {props.training.name}
                        </Typography>
                    </Grid>
                    <Grid item>
                        {props.training.completedOn ?
                            <TextField
                                type="date"
                                name="completedOn"
                                helperText="Date Completed"
                                value={moment(props.training.completedOn).format('YYYY-MM-DD')}
                                size="small"
                                id={props.training.name}
                                {...getPropsBasedOnEditValue(props.edit)}
                                disabled={props.isArchived}
                            /> :
                            <TextField
                                type="date"
                                name="completedOn"
                                size="small"
                                id={props.training.name}
                                {...getPropsBasedOnEditValue(props.edit)}
                                disabled={props.isArchived}
                            />}

                    </Grid>
                </Grid>
            </CardContent>
        </Card>)
}