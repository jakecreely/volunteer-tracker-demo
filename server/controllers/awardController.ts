import createHttpError from 'http-errors';
import mongoose from "mongoose";
import { HttpStatusCode } from "axios";
import { Award, IAward } from "../models/Award";
import { IVolunteer } from "../models/Volunteer";
import { volunteerController } from './volunteerController';

type VolunteerUsageResponse = IAward & {
    _id: mongoose.Types.ObjectId;
    isVolunteerUsingAward: boolean;
}

type AwardControllerType = {
    getVolunteersUsage: (awardId: mongoose.Types.ObjectId) => Promise<VolunteerUsageResponse>;
}

/**
 * Checks if any volunteer is using the given award.
 * @param volunteers - The list of volunteers.
 * @param awardId - The ObjectID of the award.
 * @returns True if any volunteer is using the award, false otherwise.
 */
const isAnyVolunteerUsingAward = (volunteers: IVolunteer[], awardId: mongoose.Types.ObjectId): boolean => {
    return volunteers.some(volunteer => 
        volunteer.awards.some(volunteerAward => 
            volunteerAward.awardId.toString() === awardId.toString()
        )
    );
}

/**
 * Retrieves the usage information of an award by all volunteers.
 * @param id - The ObjectID of the award.
 * @returns A Promise that resolves to a VolunteerUsageResponse object containing the award information and a flag indicating if any volunteer is using the award.
 * @throws {HttpError} If the award with the given ID is not found.
 */
const getVolunteersUsage = async function (awardId: mongoose.Types.ObjectId): Promise<VolunteerUsageResponse> {
    const volunteers = await volunteerController.findAll()

    const award = await Award.findOne({ _id: awardId }).exec();

    if (!award) {
        throw createHttpError(HttpStatusCode.NotFound, "Award Not Found With Given ID");
    } 

    const isVolunteerUsingAward = isAnyVolunteerUsingAward(volunteers, award._id);

    return {
        ...award.toObject(),
        isVolunteerUsingAward
    }
}

export const awardController: AwardControllerType = {
    getVolunteersUsage
}