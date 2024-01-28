import { Button, Card, CardContent, Grid, TextField, Typography } from "@mui/material"

export function MissingTrainingCard({ training, handleMissing, canEdit }) {

    const handleClick = () => {
        console.log('clicked')
        if (handleMissing) {
            handleMissing(training)
        }
    }

    return (
        <Card variant="outlined" disabled={!canEdit} sx={{ opacity: canEdit ? 1 : 0.7 }}>
            <CardContent>
                <Grid container justifyContent="space-between" direction="row">
                    <Grid item>
                        <Grid container spacing={1} direction='column'>
                            <Grid item>
                                <Typography gutterBottom component="div">
                                    {training.name}
                                </Typography>
                            </Grid> 
                            <Grid item>
                                <Button variant="outlined" disabled={!canEdit} size="small" onClick={handleClick} sx={{ color: canEdit ? '' : 'text.disabled' }}>
                                    Add Missing Training
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                <Grid item>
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
        </Card >
    )
}