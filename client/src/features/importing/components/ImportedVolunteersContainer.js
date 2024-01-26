import { Alert, AlertTitle, Box, Button, Grid } from "@mui/material"
import { ImportedVolunteersList } from "./ImportedVolunteersList"
import { useState } from "react"

export function ImportedVolunteersContainer(props) {

    const numberOfFixedVolunteers = props.editedVolunteers.filter((elem) => {
        return elem.errors.every((elem) => { return elem.fixed === true })
    }).length

    const numberOfVolunteersWithErrors = props.editedVolunteers.filter((elem) => {
        return elem.errors.length > 0
    }).length
    
    const [submitDisabled, setSubmitDisabled] = useState(false)

    const handleClick = (e) => {
        setSubmitDisabled(true)
        if (props.handleSaveFixed) {
            props.handleSaveFixed(e)
        }
    }

    return (
        <Grid container direction="column" spacing={2}>
            <Grid item>
                <Alert severity="error" >
                    <AlertTitle>
                        Import Failed For {numberOfVolunteersWithErrors} out of {props.editedVolunteers.length} volunteers!
                    </AlertTitle>
                    No volunteer have been created. You will need to fix each volunteer errors before you can create them.
                </Alert>
            </Grid>
            <Grid item>
                <ImportedVolunteersList editedVolunteers={props.editedVolunteers} setSelectedVolunteer={props.setSelectedVolunteer} setSelectedIndex={props.setSelectedIndex} setModalOpen={props.setModalOpen} handleSkipVolunteer={props.handleSkipVolunteer} />
            </Grid>
            <Grid item>
                <Box pt={1}>
                    <Grid container justifyContent="right">
                        {
                            numberOfFixedVolunteers > 0 ?
                            <Button variant="contained" disabled={submitDisabled} component="label" pt={3} onClick={handleClick}>
                                Create {numberOfFixedVolunteers} Fixed Volunteers
                            </Button> :
                            <Button variant="contained" component="label" pt={3} disabled>
                                Create {numberOfFixedVolunteers} Fixed Volunteers
                            </Button>
                        }
                    </Grid>
                </Box>
            </Grid>
        </Grid>
    )
}