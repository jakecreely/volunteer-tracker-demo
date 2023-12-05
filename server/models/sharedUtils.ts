import moment from "moment";
import mongoose from "mongoose";
import { IVolunteerAward, IVolunteerRole, IVolunteerTraining } from "./Volunteer";
import { AwardDocument } from "./Award";
import { IExcludedRole, TrainingDocument } from "./Training";

/**
 * Calculates the service time in months for a volunteer.
 * 
 * @param startDate - The start date of the volunteer.
 * @param breakDuration - The break duration of the volunteer.
 * @param daysThreshold - The days threshold for the award.
 * @returns {number} The service time in months.
 */
export const calculateServiceTimeInMonths = (startDate: Date, breakDuration: number, daysThreshold: number) => {
    const currentDateMinusBreakDuration = moment().subtract(breakDuration, 'days')
    const dateMinusDaysThreshold = currentDateMinusBreakDuration.subtract(daysThreshold, 'days')
    const serviceTimeInMonths = dateMinusDaysThreshold.diff(startDate, 'months')
    return serviceTimeInMonths
}

/**
 * Calculates the achieved date for a volunteer.
 * 
 * @param startDate - The start date of the volunteer.
 * @param breakDuration - The break duration of the volunteer.
 * @param requiredServiceLength - The required service length for the award.
 * @returns {Date} The achieved date.
 */
export const calculateAchievedDate = (startDate: Date, breakDuration: number, requiredServiceLength: number): Date => {
    const startDateWithBreak = moment(startDate).add(breakDuration, 'days');
    const achievedDate = startDateWithBreak.add(requiredServiceLength, 'months');
    return achievedDate.toDate();
}

/**
 * Checks if a volunteer has achieved an award.
 * 
 * @param awards - The list of awards.
 * @param idToCheck - The ObjectID of the award to check.
 * @returns {boolean} True if the volunteer has achieved the award, false otherwise.
 */
export const hasAchievedAward = (awards: IVolunteerAward[], idToCheck: mongoose.Types.ObjectId): boolean => {
    return awards.some(achievedAward => String(achievedAward.awardId) === String(idToCheck))
}

/**
 * Gets an award by its ID
 * 
 * @param awards - The list of awards.
 * @param id - The ObjectID of the award to retrieve.
 * @returns {AwardDocument | undefined} The award with the given ID or undefined if not found.
 */
export const getAwardById = (awards: AwardDocument[], id: mongoose.Types.ObjectId): AwardDocument | undefined => {
    return awards.find(award => String(award._id) === String(id))
}

/**
 * Checks if given training is valid for a volunteer.
 * 
 * @param volunteerTraining - The volunteer training to check.
 * @param fetchedTraining - The training to check against.
 * @param daysThreshold - The days threshold for the training.
 * @returns {boolean} True if the volunteer has the role, false otherwise.
 */
export const isTrainingValid = (volunteerTraining: IVolunteerTraining, fetchedTraining: TrainingDocument, daysThreshold: number): boolean => {
    if (volunteerTraining.completedOn === null) {
        return false
    }

    if (volunteerTraining.needsRetraining) {
        return false
    }

    if (!fetchedTraining) {
        return false
    }

    let currentDateWithThreshold = moment().add(daysThreshold, 'days')
    let timeSinceCompleted = currentDateWithThreshold.diff(moment(volunteerTraining.completedOn), 'years', true)
    return timeSinceCompleted < fetchedTraining.renewalFrequency
}

/**
 * Checks if a volunteer has the given training.
 * 
 * @param volunteerTraining - The volunteer training to check.
 * @param fetchedTraining - The training to check against.
 * @returns {boolean} True if the volunteer has the role, false otherwise.
 */
export const trainingMatches = (volunteerTraining: IVolunteerTraining, fetchedTraining: TrainingDocument): boolean => {
    if (volunteerTraining === null || fetchedTraining === null) {
        return false
    }
    return String(volunteerTraining.trainingId) === String(fetchedTraining._id)
}

/**
 * Checks if a volunteer has the given excluded role.
 * 
 * @param volunteerRoles - The volunteer roles to check.
 * @param excludedRoles - The excluded roles to check against.
 * @returns {boolean} True if the volunteer has the role, false otherwise.
 */
export const isRoleExcluded = (volunteerRoles: IVolunteerRole[], excludedRoles: IExcludedRole[]): boolean => {
    // If the training does not have any roles then every volunteer should have it
    if (excludedRoles === undefined || excludedRoles.length === 0) {
        return false
    }
    // Extract the role ids from the excluded roles for difference calculation
    const excludedRoleIds = excludedRoles.map(excludedRole => excludedRole.roleId.toString())
    // Get the difference between the volunteer's roles and the excluded roles based on the role ids
    const roleDifference = volunteerRoles.filter(volunteerRole => {
        return !excludedRoleIds.includes(volunteerRole.roleId.toString())
    })
    // If the difference is empty, then the volunteer has all the excluded roles
    // e.g. volunteer has roles [Monday, Tuesday] and training excluded roles [Monday, Tuesday]
    return (roleDifference.length === 0)
}
