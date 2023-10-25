import { Box, Grid } from "@mui/material";
import { Route, Routes } from "react-router-dom";
import { DisplayMailingListCard } from "./DisplayMailingListCard"

export function MailingListContainer(props) {

    return (
        <Box p={3}>
            <Routes>
                <Route path="/" element={<DisplayMailingListCard {...props} />} />
                {/* <Route path="/update/:id" element={<UpdateTrainingForm {...props} />} /> */}
                {/* <Route path="/create" element={<CreateTrainingForm {...props} />} /> */}
            </Routes>
        </Box>
    )
}