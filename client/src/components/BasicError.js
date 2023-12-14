import { Box } from "@mui/material";

// BasicError is a component that displays an error message.
// Expects the error prop to be an object with a data property.
export const BasicError = ({ error }) => {
    if (!error || !error.data) return (
        <Box>
        An unknown error has occurred.
        </Box>
    )

    return (
        <Box>
        {error.data}
        </Box>
    );  
};