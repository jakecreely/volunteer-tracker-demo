import { Card, CardContent, Grid, Typography } from "@mui/material"
import { FormInputText } from "./FormInputText"

export function AwardCard(props) {
    return (
        <Card variant="outlined">
            <CardContent>
                <Grid container direction="column" alignItems="center" spacing={1}>
                    <Grid item xs={12}>
                        <Grid container spacing={1}>
                            <Grid item>
                                <Typography gutterBottom variant="h6" component="div">
                                    {props.award.name}
                                </Typography>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={12}>
                        <FormInputText
                            name={`awards.${props.index}.achievedDate`}
                            control={props.control}
                            label="Achieved Date"
                            disabled={false}
                            readOnly={(!props.isEditing && !props.isCreateMode) || props.isArchived}
                            type="date"
                        />
                    </Grid>
                    <Grid item>
                        <FormInputText
                            name={`awards.${props.index}.givenDate`}
                            control={props.control}
                            label="Given Date"
                            disabled={false}
                            readOnly={(!props.isEditing && !props.isCreateMode) || props.isArchived}
                            type="date"
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}