import { Award, IAward } from "../models/Award";
import { IVolunteer } from "../models/Volunteer";
import createHttpError from 'http-errors';
import { volunteerController } from './volunteerController';

type VolunteerUsageResponse = IAward & {
    _id: string;
    isVolunteerUsingAward: boolean;
}

type AwardControllerType = {
    getVolunteersUsage: (id: string) => Promise<VolunteerUsageResponse>;
}

const getVolunteersUsage = async function (id: string): Promise<VolunteerUsageResponse> {
    const fetchedVolunteers = await volunteerController.findAll()

    const fetchedAward = await Award.findOne({ _id: id }).exec();

    if (!fetchedAward) {
        throw createHttpError(404, "Award Not Found With Given ID");
    } 

    let volunteersUsingAward = false;
    fetchedVolunteers.forEach(volunteer => {
        volunteer.awards.forEach(volunteerAward => {
            if (volunteerAward.awardId.toString() === fetchedAward._id.toString()) {
                volunteersUsingAward = true;
            }
        })
    })

    return {
        ...fetchedAward.toObject(),
        isVolunteerUsingAward: volunteersUsingAward
    }
}

export const awardController: AwardControllerType = {
    getVolunteersUsage
}