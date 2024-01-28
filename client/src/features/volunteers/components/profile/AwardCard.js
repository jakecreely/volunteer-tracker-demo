import { Card, CardContent, Grid, Typography } from "@mui/material"
import { FormInputText } from "../../../../components/forms/FormInputText"

export function AwardCard({ award, index, control, canEdit }) {

    return (
        <Card variant="outlined">
            <CardContent>
                <Grid container direction="column" alignItems="center" spacing={2}>
                    <Grid item xs={12}>
                        <Grid container spacing={1}>
                            <Grid item>
                                <Typography gutterBottom variant="h6" component="div">
                                    {award.name}
                                </Typography>
                                {
                                }
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={12}>
                        <FormInputText
                            name={`awards.${index}.achievedDate`}
                            control={control}
                            label="Achieved Date"
                            disabled={false}
                            readOnly={!canEdit}
                            type="date"
                        />
                    </Grid>
                    <Grid item>
                        <FormInputText
                            name={`awards.${index}.givenDate`}
                            control={control}
                            label="Given Date"
                            disabled={false}
                            readOnly={!canEdit}
                            type="date"
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}