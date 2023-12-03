import createHttpError from 'http-errors';
import { volunteerController } from './volunteerController';
import { ITraining, Training } from '../models/Training';

type VolunteerUsageResponse = ITraining & {
    _id: string;
    isVolunteerUsingTraining: boolean;
}

type TrainingControllerType = {
    getVolunteersUsage: (id: string) => Promise<VolunteerUsageResponse>;
}

const getVolunteersUsage = async function (id: string): Promise<VolunteerUsageResponse> {
    const fetchedVolunteers = await volunteerController.findAll()

    const fetchedTraining = await Training.findOne({ _id: id }).exec();

    if (!fetchedTraining) {
        throw createHttpError(404, "Training Not Found With Given ID");
    }

    let volunteersUsingTraining = false;
    fetchedVolunteers.forEach(volunteer => {
        volunteer.training.forEach(volunteerTraining => {
            if (volunteerTraining.trainingId.toString() === fetchedTraining._id.toString()) {
                volunteersUsingTraining = true;
            }
        })
    })

    return {
        ...fetchedTraining.toObject(),
        isVolunteerUsingTraining: volunteersUsingTraining
    }
}

export const trainingController: TrainingControllerType = {
    getVolunteersUsage
}