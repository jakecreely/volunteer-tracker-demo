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
                <Grid container direction="column" disabled={!canEdit} sx={{ opacity: canEdit ? 1 : 0.7 }} alignItems="center" spacing={2}>
                    <Grid item xs={12}>
                        <Grid container spacing={1}>
                            <Grid item>
                                <Grid container spacing={2}>
                                    <Grid item>
                                        <Typography gutterBotom variant="h6" component="div">
                                            {award.name}
                                        </Typography>
                                    </Grid>
                                    <Grid item>
                                        <Button variant="outlined" size="small" sx={{ color: canEdit ? '' : 'text.disabled' }} disabled={!canEdit} onClick={handleClick}>
                                            Add Award
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item>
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