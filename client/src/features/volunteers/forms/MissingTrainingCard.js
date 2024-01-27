import { Button, Card, CardContent, Grid, TextField, Typography } from "@mui/material"

export function MissingTrainingCard({ training, handleMissing, canEdit }) {

    const handleClick = () => {
        console.log('clicked')
        if (handleMissing) {
            handleMissing(training)
        }
    }

    return (
        <Card variant="outlined">
            <CardContent>
                <Grid container justifyContent="space-between" direction="row">
                    <Grid item>
                        <Grid container spacing={1} direction='column'>
                            <Grid item xs={12}>
                                <Grid container spacing={4} direction='row' alignItems="center">
                                    <Grid item>
                                        <Typography gutterBottom component="div">
                                            {training.name}
                                        </Typography>
                                    </Grid>
                                    <Grid item>
                                        <Button variant="outlined" disabled={!canEdit} size="small" onClick={handleClick}>
                                            Add Missing
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            label="Date Completed"
                            value={null}
                            type="date"
                            fullWidth
                            InputLabelProps={{
                                shrink: true,
                            }}
                            InputProps={{
                                readOnly: true
                            }}
                            size="small"
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}