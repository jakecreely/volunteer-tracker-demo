import { Route, Routes } from "react-router-dom";
import { Volunteers } from "./Volunteers";
import { Volunteer } from "./Volunteer";
import { CreateVolunteer } from "../components/CreateVolunteer";
import { VolunteerProfile } from "./VolunteerProfile";
import { UpdateVolunteerPage } from "../forms/UpdateVolunteerPage";
import { CreateVolunteerPage } from "../forms/CreateVolunteerPage";

export function VolunteerRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Volunteers />} />
            <Route path="/:id" element={<Volunteer />} />
            <Route path="/create" element={<CreateVolunteer />} />
            <Route path="/create-new" element={<CreateVolunteerPage />} />
            <Route path="/new/:id" element={<UpdateVolunteerPage />} />
        </Routes>
    )
}