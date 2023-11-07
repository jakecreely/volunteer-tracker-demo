import { Route, Routes } from "react-router-dom";
import { TrainingRoutes } from '../../training';
import { AwardRoutes } from '../../awards';
import { DocumentRoutes } from '../../documents';
import { VolunteerProfile, CreateVolunteerForm, VolunteerContainer } from '../../volunteers'
import { RoleRoutes } from '../../roles';
import { SettingsContainer } from '../../importing';
import { MailingListRoutes } from '../../mailing-list'
import { Overview } from "../components/Overview";

export function DashboardRoutes(props) {
    return (
        <Routes>
            <Route path="/overview" element={<Overview {...props} />} />
            <Route path="/volunteers" element={<VolunteerContainer />} />
            <Route path="/volunteer/:id" element={<VolunteerProfile />} />
            <Route path="/volunteers/create" element={<CreateVolunteerForm />} />
            <Route path="/training/*" element={<TrainingRoutes />} />
            <Route path="/awards/*" element={<AwardRoutes />} />
            <Route path="/documents/*" element={<DocumentRoutes />} />
            <Route path="/roles/*" element={<RoleRoutes />} />
            <Route path="/settings" element={<SettingsContainer />} />
            <Route path="/mailing-list/*" element={<MailingListRoutes />} />
        </Routes>
    )
}