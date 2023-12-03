import createHttpError from 'http-errors';
import { Role } from '../models/Role';
import { volunteerController } from './volunteerController';
import { IVolunteer } from '../models/Volunteer';
 
type VolunteerUsageResponse = IVolunteer & {
    _id: string;
    isVolunteerUsingRole: boolean;
}

type RoleControllerType = {
    getVolunteersUsage: (id: string) => Promise<VolunteerUsageResponse>;
}

const getVolunteersUsage = async function (id: string): Promise<VolunteerUsageResponse> {
    const fetchedVolunteers = await volunteerController.findAll()

    const fetchedRole = await Role.findOne({ _id: id }).exec();

    if (!fetchedRole) {
        throw createHttpError(404, "Role Not Found With Given ID");
    }

    let volunteersUsingRole = false;
    fetchedVolunteers.forEach(volunteer => {
        volunteer.roles.forEach(volunteerRole => {
            if (volunteerRole.roleId.toString() === fetchedRole._id.toString()) {
                volunteersUsingRole = true;
            }
        })
    })

    return {
        ...fetchedRole.toObject(),
        isVolunteerUsingRole: volunteersUsingRole
    }
}

export const roleController: RoleControllerType = {
    getVolunteersUsage
}