import { Box, Button, Modal } from "@mui/material";
import { useEffect, useState } from "react";
import { useImportVolunteersMutation } from "../../../features/api/apiSlice";
import { VolunteerProfile } from "../../Profile/VolunteerProfile";

export function SettingsContainer() {

    const [file, setFile] = useState(null)

    const [
        importVolunteers,
        {
            data: importedVolunteers,
            isLoading: isImporting,
            isSuccess: importSuccess,
            isError: importError
        }
    ] = useImportVolunteersMutation()

    const handleFileUpload = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        // upload file to server
        const formData = new FormData();
        formData.append('file', file);
        console.log(file)
        importVolunteers(formData)
    }

    const handleUpdate = (e) => {
        e.preventDefault()
        // Try and save the volunteers
        console.log("Handling Update")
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
        <Box p={2}>
            Import Data from CSV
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
            {file && <div>
                <p>{file.name} Uploaded</p>
                <Button
                    variant="contained"
                    component="label"
                    onClick={(e) => handleSubmit(e)}
                >
                    Submit
                </Button>
                <Button
                    variant="contained"
                    component="label"
                    onClick={() => setFile(null)}
                >
                    Cancel
                </Button>
            </div>
            }
            {importSuccess && <FailedImport handleSubmit={(e) => handleUpdate(e)} data={importedVolunteers} />}
        </Box>
    )
}

export function FailedImport(props) {
    const [modalOpen, setModalOpen] = useState(false)

    if (!props.data) return null
    const { data } = props

    if (data.canImport) {
        return (
            <Box>
                <p>Import Successful!</p>
            </Box>
        )
    } else {
        console.log(data)
        const failedVolunteers = data.volunteersFromData.filter(elem => elem.errors.length > 0)
        
        const style = {
            position:'absolute',
            overflow:'scroll',
            height:'100%',
            display:'block',
            bgcolor: 'background.paper'
          }
        
        return (
            <Box>
                <p>Import Failed For {failedVolunteers.length} volunteers!</p>
                <Button onClick={(e) => setModalOpen(true)}>View</Button>
                {
                    <Modal
                        open={modalOpen}
                        onClose={() => setModalOpen(false)}
                        style={style}
                    >
                        <Box p={10}>
                            <Button onClick={() => setModalOpen(false)}>Close</Button>
                                <VolunteerProfile
                                    isEditing={true}
                                    passedVolunteer={failedVolunteers[0].volunteer}
                                    handleSubmit={props.handleSubmit}
                                />
                        </Box>
                    </Modal>
                }
            </Box>
        )
    }
}
