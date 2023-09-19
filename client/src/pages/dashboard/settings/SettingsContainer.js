import { Alert, AlertTitle, Box, Button, Card, CardContent, Grid, LinearProgress, Modal, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useAddVolunteerMutation, useImportVolunteersMutation } from "../../../features/api/apiSlice";
import { CreateRoleForm } from "../roles/CreateRoleForm";
import { VolunteerProfile } from "../../profile/VolunteerProfile";

export function SettingsContainer() {

    const [file, setFile] = useState(null)
    const [editedVolunteers, setEditedVolunteers] = useState(null)
    const [selectedVolunteer, setSelectedVolunteer] = useState(null)
    const [selectedIndex, setSelectedIndex] = useState(null)
    const [modalOpen, setModalOpen] = useState(false)

    const [
        importVolunteers,
        {
            data: importedVolunteers,
            isLoading: isImporting,
            isSuccess: importSuccess,
            isError: importError
        }
    ] = useImportVolunteersMutation()

    const [
        createVolunteer,
        {
            data: createdVolunteer,
            isLoading: isCreating,
            isSuccess: createSuccess,
            isError: createError
        }
    ] = useAddVolunteerMutation()

    const [volunteersSavedSuccessfully, setVolunteersSavedSuccessfully] = useState(false)

    useEffect(() => {
        if (importSuccess) {
            // set all errors fixed to false
            let data = JSON.parse(JSON.stringify(importedVolunteers))
            data.volunteersFromData.forEach((elem) => {
                elem.errors.forEach((error) => {
                    error.fixed = false
                })
            })

            // added skipped if errors contain duplicate volunteer
            data.volunteersFromData.forEach((elem) => {
                elem.errors.forEach((error) => {
                    if (error.type === 'duplicateVolunteer') {
                        elem.skipped = true
                    }
                })
            })

            // sort based on amount of errors - most first - least last
            data.volunteersFromData.sort((a, b) => {
                return b.errors.length - a.errors.length
            })


            setEditedVolunteers(data)
        }
    }, [importSuccess])

    const handleFileUpload = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleAwardChange = (e, selectedAward) => {
        // Check that the award being updated is one with an error
        let data = JSON.parse(JSON.stringify(editedVolunteers))
        //let errors = JSON.parse(JSON.stringify(editedVolunteers.volunteersFromData[passedIndex].errors))

        editedVolunteers.volunteersFromData[selectedIndex].errors.forEach((elem, index) => {
            if (elem.field === selectedAward.name) {
                if (elem.type === 'notGiven') {
                    if (selectedAward.isGiven && selectedAward.givenDate !== null) {
                        data.volunteersFromData[selectedIndex].errors[index].fixed = true
                        setEditedVolunteers(data)
                    } else if (data.volunteersFromData[selectedIndex].errors[index].fixed) {
                        data.volunteersFromData[selectedIndex].errors[index].fixed = false
                        setEditedVolunteers(data)
                    }
                } else if (elem.type === 'missingValue' || elem.type === 'formatError') {
                    if (selectedAward.achievedDate !== null && selectedAward.achievedDate !== "") {
                        data.volunteersFromData[selectedIndex].errors[index].fixed = true
                        setEditedVolunteers(data)
                    } else {
                        data.volunteersFromData[selectedIndex].errors[index].fixed = false
                        setEditedVolunteers(data)
                    }
                }
            }
        })
        // Check that is given is now true and has a valid date
        // If so, remove the error from the list of errors
    }

    const handleRoleChange = (e, selectedRoles) => {
        let data = JSON.parse(JSON.stringify(editedVolunteers))

        if (selectedRoles.length > 0) {
            // set role error to fixed
            editedVolunteers.volunteersFromData[selectedIndex].errors.forEach((elem, index) => {
                if (elem.type === 'invalidRole') {
                    data.volunteersFromData[selectedIndex].errors[index].fixed = true
                    setEditedVolunteers(data)
                }
            })
        } else {
            // set role error to not fixed
            editedVolunteers.volunteersFromData[selectedIndex].errors.forEach((elem, index) => {
                if (elem.type === 'invalidRole') {
                    data.volunteersFromData[selectedIndex].errors[index].fixed = false
                    setEditedVolunteers(data)
                }
            })
        }
        console.log("Handling Role Change")
    }

    const handleTrainingChange = (e, chosenTraining, selectedTraining) => {
        console.log("Handling Training Change in Settings Container")
        let data = JSON.parse(JSON.stringify(editedVolunteers))
        data.volunteersFromData[selectedIndex].errors.forEach((elem, index) => {
            console.log(chosenTraining)
            console.log(selectedTraining)
            if (elem.type === 'formatError' && elem.field === chosenTraining.name) {
                console.log(chosenTraining.completedOn === "")
                if (chosenTraining.completedOn !== null && chosenTraining.completedOn !== "") {
                    data.volunteersFromData[selectedIndex].errors[index].fixed = true
                    setEditedVolunteers(data)
                } else if (chosenTraining.completedOn === "") {
                    console.log('Setting error to not fixed')
                    data.volunteersFromData[selectedIndex].errors[index].fixed = false
                    setEditedVolunteers(data)
                }
            }
        })
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        // upload file to server
        const formData = new FormData();
        formData.append('file', file);
        console.log(file)
        importVolunteers(formData)
    }

    const handleChange = (e) => {
        e.preventDefault()

        let data = JSON.parse(JSON.stringify(editedVolunteers))
        const errorIndex = data.volunteersFromData[selectedIndex].errors.findIndex((elem) => { return elem.field === e.target.id })

        if (errorIndex !== -1) {
            const error = data.volunteersFromData[selectedIndex].errors[errorIndex]
            if (error.field === 'breakDuration') {
                if (parseInt(e.target.value) >= 0) {
                    console.log("Breakduration is above 0")
                    data.volunteersFromData[selectedIndex].errors[errorIndex].fixed = true
                    setEditedVolunteers(data)
                } else {
                    console.log("Breakduration is below 0")
                    data.volunteersFromData[selectedIndex].errors[errorIndex].fixed = false
                    setEditedVolunteers(data)
                }
            } else {
                if (e.target.value !== "" && e.target.value !== null) {
                    data.volunteersFromData[selectedIndex].errors[errorIndex].fixed = true
                    setEditedVolunteers(data)
                } else {
                    data.volunteersFromData[selectedIndex].errors[errorIndex].fixed = false
                    setEditedVolunteers(data)
                }
            }
        }

        // e.target.id = error.field
        // e.target.value needs to be filled
        console.log(e.target.value)
    }

    const handleSaveAll = (e) => {
        e.preventDefault()

        // Save all volunteers
        editedVolunteers.volunteersFromData.forEach((elem, index) => {
            const allErrorsFixed = elem.errors.every((elem) => { return elem.fixed === true })
            if (allErrorsFixed && !elem.skipped) {
                createVolunteer(elem.volunteer)
                    .unwrap()
                    .then((payload) => {
                        console.log("Saved Volunteer")
                        console.log(payload)
                    })
                    .catch((error) => {
                        console.log(error)
                    })
            }
        })
    }

    const handleUpdate = (e, volunteer, index) => {
        e.preventDefault()

        let data = JSON.parse(JSON.stringify(editedVolunteers));
        //const allErrorsFixed = data.volunteersFromData[index].errors.every((elem) => { return elem.fixed === true })
        data.volunteersFromData[index].volunteer = volunteer
        setEditedVolunteers(data)
        setModalOpen(false)

        // if (allErrorsFixed) {
        //     console.log(volunteer)
        //     // Try and save the volunteers
        //     console.log("Handling Update")
        //     console.log("Index: " + index)
        //     createVolunteer(volunteer)
        //         .unwrap()
        //         .then((payload) => {
        //             // update volunteer in index using set hook and payload
        //             data.volunteersFromData[index].volunteer = payload
        //             data.volunteersFromData[index].errors = []
        //             setEditedVolunteers(data)
        //         })
        //         .catch((error) => {
        //             console.log(error)
        //         })
        // } else {
        //     console.log("Not all errors fixed")
        // }
    }

    const handleCancel = () => {
        console.log("Handling Cancel In SettingsContainer")
        handleModalClose()
    }

    const handleSkipVolunteer = (index) => {
        // set all errors for selected volunteer to false
        let data = JSON.parse(JSON.stringify(editedVolunteers))
        data.volunteersFromData[index].skipped = !data.volunteersFromData[index].skipped
        setEditedVolunteers(data)
    }

    const handleIgnore = (errorIndex) => {
        console.log("Handling Ignore")
        console.log("Error Index: " + errorIndex)
        let data = JSON.parse(JSON.stringify(editedVolunteers))
        data.volunteersFromData[selectedIndex].errors[errorIndex].fixed = true
        setEditedVolunteers(data)
    }

    const handleModalClose = () => {
        // set all errors for selected volunteer to false
        // let data = JSON.parse(JSON.stringify(editedVolunteers))
        // data.volunteersFromData[selectedIndex].errors.forEach((elem) => {
        //     elem.fixed = false
        // })
        console.log("Bug: If I save and then reopen and click cancel the errors are set to not fixed but the info is still saved")
        //setEditedVolunteers(data)
        setModalOpen(false)
    }

    return (
        <Box p={3}>
            <Card>
                <CardContent>
                    <Grid container direction="row" justifyContent="space-between" alignItems="center">
                        <Grid item>
                            Import Volunteer Data from CSV
                        </Grid>
                        <Grid item>
                            <Button
                                variant="contained"
                                component="label"
                            >
                                Upload File
                                <input
                                    type="file"
                                    accept=".csv"
                                    hidden
                                    onChange={(e) => handleFileUpload(e)}
                                />
                            </Button>
                        </Grid>
                    </Grid>
                    {file && <Grid container direction="column">
                        <Grid item>
                            <p>{file.name} Uploaded Successfully</p>
                        </Grid>
                        {!importSuccess && <Grid item>
                            <Grid container spacing={3}>
                                <Grid item>
                                    <Button
                                        variant="contained"
                                        component="label"
                                        onClick={(e) => handleSubmit(e)}
                                    >
                                        Submit
                                    </Button>
                                </Grid>
                                <Grid item>
                                    <Button
                                        variant="contained"
                                        component="label"
                                        onClick={() => setFile(null)}
                                    >
                                        Cancel
                                    </Button>
                                </Grid>
                            </Grid>
                        </Grid>}
                    </Grid>
                    }
                    {isImporting && <Box p={3}><LinearProgress /></Box>}
                    {editedVolunteers && <Box sx={{ overflow: 'hidden' }}>
                        <p>
                            Import Failed For {editedVolunteers.volunteersFromData.filter(elem => elem.errors.length > 0).length} out of {editedVolunteers.volunteersFromData.length} volunteers! No volunteer have been created. You will need to fix each volunteer errors before you can save.
                        </p>
                        <Box>
                            {createError && <Box>
                                <Alert severity="error">
                                    <AlertTitle>Saving Error</AlertTitle>
                                    There was an error saving the volunteers
                                </Alert>
                            </Box>}
                            {
                                createSuccess && <Box>
                                    <Alert severity="success">
                                        <AlertTitle>Success</AlertTitle>
                                        Volunteers Saved Successfully
                                    </Alert>
                                </Box>
                            }
                            <Box pt={2} pb={2}>
                                <Grid container direction='column'>
                                    {
                                        editedVolunteers.volunteersFromData.every((elem) => {
                                            return elem.errors.every((elem) => { return elem.fixed === true }) || elem.skipped
                                        }) ?
                                            <Box>
                                                <Grid item>
                                                    All Errors Fixed. Can now save.
                                                </Grid>
                                                <Grid item>
                                                    <Button variant="contained" component="label" pt={3} onClick={(e) => handleSaveAll(e)}>
                                                        Create Selected Volunteers
                                                    </Button>
                                                </Grid>
                                            </Box>
                                            :
                                            <Box>
                                                <Grid item>
                                                    Not All Errors Fixed. Cannot save.
                                                </Grid>
                                                <Grid item>
                                                    <Button variant="contained" component="label" pt={3} disabled>
                                                        Create Selected Volunteers
                                                    </Button>
                                                </Grid>
                                            </Box>
                                    }
                                </Grid>
                            </Box>
                        </Box>
                        <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
                            <Table size="small" aria-label="simple table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Volunteer Name</TableCell>
                                        <TableCell>Errors</TableCell>
                                        <TableCell></TableCell>
                                        <TableCell></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {
                                        editedVolunteers.volunteersFromData.map((elem, index) => {
                                            if (elem.errors.length === 0) {
                                                return <TableRow key={elem.volunteer.name} sx={elem.skipped ? { backgroundColor: '#f5f5f5' } : {}}>
                                                    <TableCell>{elem.volunteer.name}</TableCell>
                                                    <TableCell>
                                                        <Alert severity="success">No Errors</Alert>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button variant="outlined" onClick={(e) => {
                                                            setSelectedVolunteer(elem)
                                                            setSelectedIndex(index)
                                                            setModalOpen(true)
                                                        }}>View Volunteer</Button>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button variant="outlined" onClick={() => handleSkipVolunteer(index)}>
                                                            {elem.skipped ? "Keep Volunteer" : "Skip Volunteer"}
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            }

                                            const allErrorsFixed = elem.errors.every((elem) => { return elem.fixed === true })
                                            const errorIsDuplicateVolunteer = elem.errors.some((elem) => { return elem.type === 'duplicateVolunteer' })
                                            if (errorIsDuplicateVolunteer) {
                                                return <TableRow key={elem.volunteer.name} sx={elem.skipped ? { backgroundColor: '#f5f5f5' } : {}}>
                                                    <TableCell>{elem.volunteer.name}</TableCell>
                                                    <TableCell>
                                                        <Alert severity="warning">Duplicate of a volunteer already added</Alert>
                                                    </TableCell>
                                                    <TableCell>
                                                    </TableCell>
                                                    <TableCell>

                                                    </TableCell>
                                                </TableRow>
                                            }

                                            const errorsFixed = elem.errors.filter((elem) => { return elem.fixed === true })
                                            return <TableRow key={elem.volunteer.name} sx={elem.skipped ? { backgroundColor: '#f5f5f5' } : {}}>
                                                <TableCell>{elem.volunteer.name}</TableCell>
                                                <TableCell>
                                                    <Alert severity={allErrorsFixed ? "success" : "warning"}>
                                                        {errorsFixed.length} Out Of {elem.errors.length} Errors Fixed
                                                    </Alert>
                                                </TableCell>
                                                <TableCell>
                                                    <Button variant="outlined" onClick={(e) => {
                                                        setSelectedVolunteer(elem)
                                                        setSelectedIndex(index)
                                                        setModalOpen(true)
                                                    }}>Fix Errors</Button>
                                                </TableCell>
                                                <TableCell>
                                                    <Button variant="outlined" onClick={() => handleSkipVolunteer(index)}>
                                                        {elem.skipped ? "Keep Volunteer" : "Skip Volunteer"}
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        })
                                    }
                                </TableBody>
                            </Table>
                        </TableContainer>
                        {
                            selectedVolunteer && <VolunteerModal
                                data={selectedVolunteer}
                                volunteerErrors={editedVolunteers.volunteersFromData[selectedIndex].errors}
                                handleSubmit={(e, volunteer, index) => handleUpdate(e, volunteer, index)}
                                selectedIndex={selectedIndex}
                                handleAwardChange={(e, selectedAward) => handleAwardChange(e, selectedAward)}
                                handleCancel={() => handleCancel()}
                                handleChange={(e) => handleChange(e)}
                                modalOpen={modalOpen}
                                handleIgnore={(errorIndex) => handleIgnore(errorIndex)}
                                handleRoleChange={(e, selectedRoles) => handleRoleChange(e, selectedRoles)}
                                handleTrainingChange={(e, chosenTraining, selectedTraining) => handleTrainingChange(e, chosenTraining, selectedTraining)}
                                handleModalClose={() => handleModalClose()}
                            />
                        }
                    </Box>}
                </CardContent>
            </Card>
        </Box>
    )
}

// export function FailedImport(props) {

//     if (!props.data) return null
//     const { data } = props

//     const handleErrorFixed = (volunteerIndex, errorIndex) => {
//         console.log("Handling Error Fixed")
//         data.volunteersFromData[volunteerIndex].errors[errorIndex].fixed = true
//     }

//     if (data.canImport) {
//         return (
//             <Box>
//                 <p>Import Successful!</p>
//             </Box>
//         )
//     } else {
//         const failedVolunteers = data.volunteersFromData.filter(elem => elem.errors.length > 0)           

//         return (
//             <Box>
//                 <p>Import Failed For {failedVolunteers.length} volunteers!</p>
//                 {
//                     data.volunteersFromData.map((elem, index) => {
//                         if (elem.errors.length > 0) {
//                             return <div key={index}>
//                                 <Button onClick={(e) => {
//                                     setSelectedVolunteer(elem)
//                                     setSelectedIndex(index)
//                                     setModalOpen(true)
//                                 }}>{elem.volunteer.name}</Button>
//                             </div>
//                         }
//                     })
//                 }
//                 {
//                     selectedIndex && <VolunteerModal
//                         data={data.volunteersFromData[selectedIndex]}
//                         handleSubmit={props.handleSubmit}
//                         selectedIndex={selectedIndex}
//                         handleAwardChange={props.handleAwardChange}
//                         handleCancel={() => props.handleCancel()}
//                         modalOpen={modalOpen}
//                         setModalOpen={(value) => setModalOpen(value)}
//                         />
//                 }
//             </Box>
//         )
//     }
// }

function VolunteerModal(props) {

    const style = {
        overflow: 'scroll',
        height: '90%',
        backgroundColor: 'white',
        marginTop: '50px',
        marginLeft: '150px',
        marginRight: '150px',
        position: 'relative'
    }

    if (!props.data) return null

    return (
        <Modal
            open={props.modalOpen}
        >
            <Box style={style}>
                <Box style={{
                    backgroundColor: 'white',
                    position: 'sticky',
                    top: '0', // Make sure top is set to 0 for sticky positioning
                    zIndex: '10', // Set a zIndex to ensure it's above other content
                }}>
                    {
                        props.volunteerErrors.map((elem, index) => {
                            if (elem.type === 'invalidRole') {
                                return <Alert severity={elem.fixed ? "success" : "warning"} action={!elem.fixed &&
                                    <RoleModal errors={elem} role={{ name: elem.field }} />
                                }>
                                    <div>Invalid Role: {elem.message}</div>
                                </Alert>
                            } else if (elem.type === 'notGiven' || elem.type === 'formatError' || elem.type === 'missingValue') {
                                return <Alert severity={elem.fixed ? "success" : "warning"} action={!elem.fixed &&
                                    <Button color="inherit" size="small" onClick={() => props.handleIgnore(index)}>Ignore</Button>
                                }>
                                    <div>{elem.message}</div>
                                </Alert>
                            } else {
                                return <Alert severity={elem.fixed ? "success" : "warning"}>
                                    <div>{elem.message}</div>
                                </Alert>
                            }
                        })
                    }
                </Box>
                {props.data && <VolunteerProfile
                    isEditing={true}
                    passedVolunteer={props.data.volunteer}
                    handleAwardChange={props.handleAwardChange}
                    handleRoleChange={props.handleRoleChange}
                    handleTrainingChange={props.handleTrainingChange}
                    handleSubmit={props.handleSubmit}
                    handleChange={props.handleChange}
                    handleCancel={props.handleCancel}
                    selectedIndex={props.selectedIndex}
                />
                }
            </Box>
        </Modal>
    )
}

function RoleModal(props) {
    const [open, setOpen] = useState(false);
    const handleOpen = () => {
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
    };

    const handleSuccess = () => {
        console.log("Handling Role Success")
        setOpen(false)
    }

    const style = {
        overflow: 'scroll',
        height: '90%',
        backgroundColor: 'white',
        marginTop: '50px',
        marginLeft: '150px',
        marginRight: '150px',
        position: 'relative'
    }

    return (
        <React.Fragment>
            <Button color="inherit" size="small" onClick={handleOpen}>Add Role</Button>
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="child-modal-title"
                aria-describedby="child-modal-description"
            >
                <CreateRoleForm role={props.role} handleSuccess={() => handleSuccess()} />
            </Modal>
        </React.Fragment>
    );
}
