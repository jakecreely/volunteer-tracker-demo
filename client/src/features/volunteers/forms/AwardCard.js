import { Button, Card, CardContent, Grid, Typography } from "@mui/material"
import { FormInputText } from "./FormInputText"

export function AwardCard({ award, index, control, canEdit, isUpcoming, handleUpcoming }) {

    const handleClick = () => {
        console.log('clicked')
        if (handleUpcoming) {
            handleUpcoming(award)
        }
    }

    return (
        <Card variant="outlined">
            <CardContent>
                <Grid container direction="column" alignItems="center" spacing={1}>
                    <Grid item xs={12}>
                        <Grid container spacing={1}>
                            <Grid item>
                                <Typography gutterBottom variant="h6" component="div">
                                    {award.name}
                                    {isUpcoming &&
                                        <Button variant="outlined" size="small" onClick={handleClick}>
                                            Add
                                        </Button>}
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