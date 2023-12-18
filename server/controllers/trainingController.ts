import mongoose from 'mongoose';
import createHttpError from 'http-errors';
import { HttpStatusCode } from 'axios';
import { volunteerController } from './volunteerController';
import { ITraining, Training } from '../models/Training';
import { IVolunteer } from '../models/Volunteer';

type VolunteerUsageResponse = ITraining & {
    _id: mongoose.Types.ObjectId;
    isVolunteerUsingTraining: boolean;
}

type TrainingControllerType = {
    getVolunteersUsage: (trainingId: mongoose.Types.ObjectId) => Promise<VolunteerUsageResponse>;
}

/**
 * Checks if any volunteer is using a specific training.
 * @param volunteers - The array of volunteers.
 * @param trainingId - The ObjectID of the training to check.
 * @returns True if any volunteer is using the training, false otherwise.
 */
const isAnyVolunteerUsingTraining = (volunteers: IVolunteer[], trainingId: mongoose.Types.ObjectId): boolean => {
    return volunteers.some(volunteer => 
        volunteer.training.some(volunteerTraining => 
            volunteerTraining.trainingId.toString() === trainingId.toString()
        )
    );
}

/**
 * Retrieves the usage information of volunteers for a specific training.
 * @param trainingId The ObjectID of the training.
 * @returns A Promise that resolves to a VolunteerUsageResponse object containing the training information and a flag indicating if any volunteer is using the training.
 */
const getVolunteersUsage = async function (trainingId: mongoose.Types.ObjectId): Promise<VolunteerUsageResponse> {
    const volunteers = await volunteerController.findAll()

    const training = await Training.findOne({ _id: trainingId }).exec();

    if (!training) {
        throw createHttpError(HttpStatusCode.NotFound, "Training Not Found With Given ID");
    }

    const isVolunteerUsingTraining = isAnyVolunteerUsingTraining(volunteers, training._id);

    return {
        ...training.toObject(),
        isVolunteerUsingTraining
    }
}

export const trainingController: TrainingControllerType = {
    getVolunteersUsage
}