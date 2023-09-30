import { Alert, Grid, Snackbar } from "@mui/material";

export default function StatusSnackbar(props) {
    return (
        <Snackbar open={true} autoHideDuration={6000} anchorOrigin={{ vertical: props.anchorVertical, horizontal: props.anchorHorizontal }}>
            <Alert severity={props.statusType} sx={{ width: '100%' }} >
                <Grid direction="row">
                    <Grid item>
                        {props.statusTitle}
                    </Grid>
                    {props.errorMessage && <Grid item>
                        {props.errorMessage}
                    </Grid>}
                </Grid>
            </Alert>
        </Snackbar>
    )
}