import { Route, Routes } from "react-router-dom";
import { Volunteers } from "./Volunteers";
import { Volunteer } from "./Volunteer";
import { CreateVolunteer } from "../components/CreateVolunteer";
import { VolunteerProfile } from "./VolunteerProfile";

export function VolunteerRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Volunteers />} />
            <Route path="/:id" element={<Volunteer />} />
            <Route path="/create" element={<CreateVolunteer />} />
            <Route path="/new/:id" element={<VolunteerProfile />} />
        </Routes>
    )
}