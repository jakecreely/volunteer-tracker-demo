import mongoose from 'mongoose';
import createHttpError from 'http-errors';
import { HttpStatusCode } from 'axios';
import { Role } from '../models/Role';
import { volunteerController } from './volunteerController';
import { IVolunteer } from '../models/Volunteer';
 
type RoleUsageResponse = {
    _id: mongoose.Types.ObjectId;
    name: string;
    __v: number;
    isVolunteerUsingRole: boolean;
}

type RoleControllerType = {
    getVolunteersUsage: (roleId: mongoose.Types.ObjectId) => Promise<RoleUsageResponse>;
}

/**
 * Checks if any volunteer is using the given role.
 * @param volunteers - The list of volunteers.
 * @param roleId - The ObjectID of the role.
 * @returns True if any volunteer is using the role, false otherwise.
 */
const isAnyVolunteerUsingRole = (volunteers: IVolunteer[], roleId: mongoose.Types.ObjectId): boolean => {
    return volunteers.some(volunteer => 
        volunteer.roles.some(volunteerRole => 
            volunteerRole.roleId.toString() === roleId.toString()
        )
    );
}

/**
 * Retrieves the volunteer usage information for a specific role.
 * @param roleId - The ObjectID of the role.
 * @returns A Promise that resolves to a VolunteerUsageResponse object.
 * @throws {HttpError} If the role is not found with the given ID.
 */
const getVolunteersUsage = async function (roleId: mongoose.Types.ObjectId): Promise<RoleUsageResponse> {
    const volunteers = await volunteerController.findAll()

    const role = await Role.findOne({ _id: roleId }).exec();

    if (!role) {
        throw createHttpError(HttpStatusCode.NotFound, "Role Not Found With Given ID");
    }

    const isVolunteerUsingRole = isAnyVolunteerUsingRole(volunteers, role._id);

    return {
        ...role.toObject(),
        isVolunteerUsingRole
    }
}

export const roleController: RoleControllerType = {
    getVolunteersUsage
}