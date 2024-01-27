import { Button, Card, CardContent, Grid, TextField, Typography } from "@mui/material"

export function UpcomingAwardCard({ award, canEdit, handleUpcoming }) {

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
                                    <Button variant="outlined" size="small" onClick={handleClick}>
                                        Add
                                    </Button>
                                </Typography>
                                {
                                }
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            label="Achieved Date"
                            value={award.achievedDate}
                            size="small"
                            type="date"
                            InputLabelProps={{
                                shrink: true,
                            }}
                            InputProps={{
                                readOnly: true
                            }}
                        />
                    </Grid>
                    <Grid item>
                        <TextField
                            label="Given Date"
                            value={award.givenDate}
                            size="small"
                            type="date"
                            InputLabelProps={{
                                shrink: true,
                            }}
                            InputProps={{
                                readOnly: true
                            }}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}