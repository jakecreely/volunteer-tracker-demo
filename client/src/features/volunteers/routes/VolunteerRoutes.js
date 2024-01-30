import { Route, Routes } from "react-router-dom";
import { Volunteers } from "./Volunteers";
import { CreateVolunteer } from "./CreateVolunteer";
import { Volunteer } from './Volunteer'

export function VolunteerRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Volunteers />} />
            <Route path="/:id" element={<Volunteer />} />
            <Route path="/create" element={<CreateVolunteer />} />
        </Routes>
    )
}