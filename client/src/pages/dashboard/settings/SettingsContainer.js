import { Box, Button } from "@mui/material";
import { useState } from "react";
import { useImportVolunteersMutation } from "../../../features/api/apiSlice";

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
            {importSuccess && <p>Import Successful</p>}
        </Box>
    )
}