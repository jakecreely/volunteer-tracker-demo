import { Route, Routes } from "react-router-dom";
import { Volunteers } from "./Volunteers";
import { Volunteer } from "./Volunteer";
import { CreateVolunteer } from "../components/CreateVolunteer";
import { UpdateVolunteerPage } from "../forms/UpdateVolunteerPage";
import { CreateVolunteerPage } from "../forms/CreateVolunteerPage";

export function VolunteerRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Volunteers />} />
            {/* <Route path="/:id" element={<Volunteer />} /> */}
            {/* <Route path="/create" element={<CreateVolunteer />} /> */}
            <Route path="/create" element={<CreateVolunteerPage />} />
            <Route path="/:id" element={<UpdateVolunteerPage />} />
        </Routes>
    )
}