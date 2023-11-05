import { Route, Routes } from "react-router-dom";
import CreateTrainingForm from "../components/CreateTrainingForm";
import { Trainings } from "./Trainings";
import { Training } from "./Training";

export function TrainingRoutes(props) {

    return (
        <Routes>
            <Route path="/" element={<Trainings />} />
            <Route path="/update/:id" element={<Training />} />
            <Route path="/create" element={<CreateTrainingForm {...props} />} />
        </Routes>
    )
}