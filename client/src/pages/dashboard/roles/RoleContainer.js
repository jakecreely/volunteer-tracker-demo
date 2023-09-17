import { Box } from "@mui/material";
import { DisplayRoleCard } from "./DisplayRoleCard";
import { CreateRoleForm } from "./CreateRoleForm";
import { Route, Routes, useNavigate } from "react-router-dom";
import { UpdateRoleForm } from "./UpdateRoleForm";

export function RoleContainer(props) {

    const navigate = useNavigate()

    const handleSuccess = () => {
        console.log("Successfully created role")
        navigate('/dashboard/roles')
    }

    return (
        <Box p={3}>
            <Routes>
                <Route path="/" element={<DisplayRoleCard {...props} />} />
                <Route path="/update/:id" element={<UpdateRoleForm {...props} />} />
                <Route path="/create" element={<CreateRoleForm {...props} handleSuccess={() => handleSuccess()} />} />
            </Routes>
        </Box>
    )
}