import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export function ProfileButton(props) {
    const navigate = useNavigate()

    if (!props.id) return null

    return (
        <Button variant="outlined" size='small' onClick={() => navigate('/dashboard/volunteers/' + props.id)}>
            {props.title ? props.title : 'Profile'}
        </Button>
    )
}