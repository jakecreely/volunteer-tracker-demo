import { Alert, AlertTitle, Box, Button, Card, CardContent, Grid, LinearProgress, Modal, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useAddVolunteerMutation, useImportVolunteersMutation } from "../../../features/api/apiSlice";
import { VolunteerProfile } from "../../Profile/VolunteerProfile";
import { CreateRoleForm } from "../roles/CreateRoleForm";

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
            if (elem.type === 'notGiven' && elem.field === selectedAward.name) {
                if (selectedAward.isGiven && selectedAward.givenDate !== null) {
                    data.volunteersFromData[selectedIndex].errors[index].fixed = true
                    setEditedVolunteers(data)
                } else if (data.volunteersFromData[selectedIndex].errors[index].fixed) {
                    data.volunteersFromData[selectedIndex].errors[index].fixed = false
                    setEditedVolunteers(data)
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

    const handleSubmit = (e) => {
        e.preventDefault()
        // upload file to server
        const formData = new FormData();
        formData.append('file', file);
        console.log(file)
        importVolunteers(formData)
    }

    const handleSaveAll = (e) => {
        e.preventDefault()

        // Save all volunteers
        editedVolunteers.volunteersFromData.forEach((elem, index) => {
            const allErrorsFixed = elem.errors.every((elem) => { return elem.fixed === true })
            if (allErrorsFixed) {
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

    const handleIgnore = (errorIndex) => {
        console.log("Handling Ignore")
        console.log("Error Index: " + errorIndex)
        let data = JSON.parse(JSON.stringify(editedVolunteers))
        data.volunteersFromData[selectedIndex].errors[errorIndex].fixed = true
        setEditedVolunteers(data)
    }

    const handleModalClose = () => {
        // set all errors for selected volunteer to false
        let data = JSON.parse(JSON.stringify(editedVolunteers))
        data.volunteersFromData[selectedIndex].errors.forEach((elem) => {
            elem.fixed = false
        })
        console.log("Bug: If I save and then reopen and click cancel the errors are set to not fixed but the info is still saved")
        setEditedVolunteers(data)
        setModalOpen(false)
    }

    useEffect(() => {
        if (importSuccess) {
            console.log("Import Success")
            console.log(importedVolunteers)
        }
    }, [importSuccess])

    useEffect(() => {
        if (importError) {
            console.log("Import Error")
            console.log(importedVolunteers)
        }
    }, [importError])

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
                        <Grid item>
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
                        </Grid>
                    </Grid>
                    }
                    {isImporting && <Box p={3}><LinearProgress /></Box>}
                    {editedVolunteers && <Box>
                        <p>
                            Import Failed For {editedVolunteers.volunteersFromData.filter(elem => elem.errors.length > 0).length} out of {editedVolunteers.volunteersFromData.length} volunteers! No volunteer have been saved. You will need to fix each volunteer errors before you can save.
                        </p>
                        <TableContainer component={Paper}>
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
                                            const allErrorsFixed = elem.errors.every((elem) => { return elem.fixed === true })
                                            const errorsFixed = elem.errors.filter((elem) => { return elem.fixed === true })
                                                return <TableRow key={elem.volunteer.name}>
                                                    <TableCell>{elem.volunteer.name}</TableCell>
                                                    <TableCell>{errorsFixed.length} out of {elem.errors.length} errors fixed</TableCell>
                                                    <TableCell>
                                                        <Button onClick={(e) => {
                                                            setSelectedVolunteer(elem)
                                                            setSelectedIndex(index)
                                                            setModalOpen(true)
                                                        }}>Fix Errors</Button>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button onClick={(e) => {
                                                            console.log("Skipping Volunteer")
                                                        }}>Skip Volunteer</Button>
                                                    </TableCell>
                                                </TableRow>
                                        })
                                    }
                                    {/* {
                                        // Add row for volunteers with no errors
                                        editedVolunteers.volunteersFromData.map((elem, index) => {
                                            const allErrorsFixed = elem.errors.every((elem) => { return elem.fixed === true })
                                            const errorsFixed = elem.errors.filter((elem) => { return elem.fixed === true })
                                            if (allErrorsFixed) {
                                                return <TableRow key={elem.volunteer.name}>
                                                    <TableCell>{elem.volunteer.name}</TableCell>
                                                    <TableCell>No Errors</TableCell>
                                                    <TableCell>
                                                        <Button onClick={(e) => {
                                                            setSelectedVolunteer(elem)
                                                            setSelectedIndex(index)
                                                            setModalOpen(true)
                                                        }}>View Volunteer</Button>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button onClick={(e) => {
                                                            console.log("Skipping Volunteer")
                                                        }}>Skip Volunteer</Button>
                                                    </TableCell>
                                                </TableRow>
                                            }
                                        })
                                    } */}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <Box pt={3}>
                            {
                                editedVolunteers.volunteersFromData.every((elem) => {
                                    return elem.errors.every((elem) => { return elem.fixed === true })
                                }) ?
                                    <Button variant="contained" component="label" onClick={(e) => handleSaveAll(e)}>
                                        Save All Volunteers
                                    </Button> :
                                    <Button variant="contained" component="label" disabled>
                                        Save All Volunteers
                                    </Button>
                            }
                        </Box>
                        {
                            selectedIndex && <VolunteerModal
                                data={selectedVolunteer}
                                volunteerErrors={editedVolunteers.volunteersFromData[selectedIndex].errors}
                                handleSubmit={(e, volunteer, index) => handleUpdate(e, volunteer, index)}
                                selectedIndex={selectedIndex}
                                handleAwardChange={(e, selectedAward) => handleAwardChange(e, selectedAward)}
                                handleCancel={() => handleCancel()}
                                modalOpen={modalOpen}
                                handleIgnore={(errorIndex) => handleIgnore(errorIndex)}
                                handleRoleChange={(e, selectedRoles) => handleRoleChange(e, selectedRoles)}
                                handleModalClose={() => handleModalClose()}
                            />
                        }
                        {
                            volunteersSavedSuccessfully && <Box>
                                <Alert severity="success">
                                    <AlertTitle>Success</AlertTitle>
                                    All Volunteers Saved Successfully
                                </Alert>
                            </Box>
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
                            } else if (elem.type === 'notGiven') {
                                return <Alert severity={elem.fixed  ? "success" : "warning"} action={!elem.fixed &&
                                    <Button color="inherit" size="small" onClick={() => props.handleIgnore(index)}>Ignore</Button>
                                }>
                                    <div>Not Given: {elem.message}</div>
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
                    handleSubmit={props.handleSubmit}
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
