import moment from 'moment';
import createHttpError from 'http-errors';
import mongoose from 'mongoose';
import { HttpStatusCode } from 'axios';
import { IVolunteer, IVolunteerAward, IVolunteerDocument, MissingTrainingResponse, OverdueTrainingResponse, Volunteer } from '../models/Volunteer';
import { Training } from '../models/Training';
import { Document, DocumentDocument } from '../models/Document';
import { Award } from '../models/Award';
import { Role } from '../models/Role';

type VolunteerControllerType = {
    findAll: () => Promise<IVolunteer[]>;
    findUpcomingTraining: (daysThreshold: number) => Promise<UpcomingTrainingResponse[]>;
    findUpcomingTrainingForVolunteer: (volunteerId: mongoose.Types.ObjectId, daysThreshold: number) => Promise<UpcomingTrainingResponse>;
    findUpcomingBirthdays: (daysThreshold: number, showArchived: boolean) => Promise<UpcomingBirthdayResponse[]>;
    findOutstandingDocuments: () => Promise<OutstandingDocumentsResponse[]>;
    findUpcomingAwards: (daysThreshold: number) => Promise<UpcomingAwardsResponse[]>;
    findUpcomingAwardsForVolunteer: (volunteerId: mongoose.Types.ObjectId, daysThreshold: number) => Promise<UpcomingAwardsResponse>;
    updateOverdueTraining: () => Promise<IVolunteer[]>;
    importVolunteers: (csvFile: string[][]) => Promise<ImportVolunteersResponse>;
}

/**
 * Finds all volunteers and sorts by name.
 * @returns A Promise that resolves to an array of all volunteers sorted by name.
 */
const findAll = async function (): Promise<IVolunteer[]> {
    const volunteers = await Volunteer.find({}).sort({ name: 1 });
    return volunteers;
};

type UpcomingTrainingResponse = {
    volunteer: {
        _id: mongoose.Types.ObjectId;
        name: string;
        isArchived: boolean;
    };
    missingTraining: MissingTrainingResponse[];
    overdueTraining: OverdueTrainingResponse[];
}

/**
 * Finds upcoming training for volunteers based on a given days threshold.
 * @param daysThreshold - The number of days to consider for upcoming training.
 * @returns A promise that resolves to an array of UpcomingTrainingResponse objects.
 * @throws {HttpError} If the daysThreshold is less than 0 or if no training or volunteers are found.
 */
const findUpcomingTraining = async function (daysThreshold: number): Promise<UpcomingTrainingResponse[]> {
    if (daysThreshold < 0) {
        throw createHttpError(HttpStatusCode.BadRequest, "daysThreshold must be greater than or equal to 0")
    }

    const allTraining = await Training.find({})

    if (allTraining.length === 0) {
        throw createHttpError(HttpStatusCode.NotFound, "No Training Found For Finding Upcoming Training")
    }

    const volunteers = await Volunteer.find({});

    const upcomingTrainingDataForVolunteers = volunteers.map(async (volunteer) => {
        const missingTraining = await volunteer.findMissingTraining(allTraining);
        const overdueTraining = await volunteer.findOverdueTraining(allTraining, daysThreshold);
        return {
            volunteer: {
                _id: volunteer._id,
                name: volunteer.name,
                isArchived: volunteer.isArchived
            },
            missingTraining: missingTraining,
            overdueTraining: overdueTraining
        };
    });

    return Promise.all(upcomingTrainingDataForVolunteers);
};

/**
 * Finds upcoming training for a specific volunteer based on a given days threshold.
 * @param volunteerId - The ObjectID of the volunteer.
 * @param daysThreshold - The number of days to consider for upcoming training.
 * @returns A Promise that resolves to an UpcomingTrainingResponse object.
 * @throws {HttpError} If the daysThreshold is less than 0, if no training is found, or if the volunteer is not found.
 */
const findUpcomingTrainingForVolunteer = async function (volunteerId: mongoose.Types.ObjectId, daysThreshold: number): Promise<UpcomingTrainingResponse> {
    if (daysThreshold < 0) {
        throw createHttpError(HttpStatusCode.BadRequest, "daysThreshold must be greater than or equal to 0")
    }

    const allTraining = await Training.find({})

    if (allTraining.length === 0) {
        throw createHttpError(HttpStatusCode.NotFound, "No Training Found For Finding Upcoming Training");
    }

    const volunteer = await Volunteer.findOne({ _id: volunteerId })

    if (!volunteer) {
        throw createHttpError(HttpStatusCode.NotFound, "Volunteer Not Found For Finding Upcoming Training");
    }

    const missingTraining = await volunteer.findMissingTraining(allTraining);
    const overdueTraining = await volunteer.findOverdueTraining(allTraining, daysThreshold);

    return {
        volunteer: {
            _id: volunteer._id,
            name: volunteer.name,
            isArchived: volunteer.isArchived
        },
        missingTraining: missingTraining,
        overdueTraining: overdueTraining,
    };
};

type UpcomingBirthdayResponse = {
    _id: mongoose.Types.ObjectId;
    name: string;
    birthday: Date;
    daysUntilBirthday: number;
}

/**
 * Finds upcoming birthdays for volunteers based on a given days threshold.
 * @param daysThreshold - Number of days to consider for upcoming birthdays
 * @returns A Promise that resolves to an array of UpcomingBirthdayResponse objects sorted by days remaining till birthday.
 * @throws {HttpError} If the daysThreshold is less than 0.
 */
const findUpcomingBirthdays = async function (daysThreshold: number, showArchived: boolean): Promise<UpcomingBirthdayResponse[]> {
    if (daysThreshold < 0) {
        throw createHttpError(HttpStatusCode.BadRequest, "daysThreshold must be greater than or equal to 0")
    }

    const today = moment()
    const upcomingDate = moment().add(daysThreshold, 'days')
    let volunteers = null
    if (showArchived) {
        volunteers = await Volunteer.find({}).select('_id name birthday')
    } else {
        volunteers = await Volunteer.find({isArchived: false}).select('_id name birthday')
    }

    // Filter volunteers to only include those with birthdays between today and upcomingDate
    const upcomingBirthdays = volunteers.filter(volunteer => {
        const birthdayThisYear = moment(volunteer.birthday).set('year', today.year())

        // True if birthday is in the same years and is between today and upcoming
        let isBetween = birthdayThisYear.isBetween(today, upcomingDate, null, '[]')

        // If upcoming is next year and birthday has not been found yet
        if (upcomingDate.year() > today.year() && !isBetween) {
            const birthdayNextYear = moment(volunteer.birthday).set('year', today.year() + 1);
            isBetween = birthdayNextYear.isBetween(today, upcomingDate, null, '[]')
        }

        return isBetween;
    }).map(volunteer => { // Add Days Until Birthdays To Valid Birthdays
        const birthday = moment(volunteer.birthday).set('year', today.year());

        if (upcomingDate.year() > today.year() && !birthday.isBetween(today, upcomingDate, null, '[]')) {
            birthday.set('year', today.year() + 1);
        }

        const daysUntilBirthday = birthday.diff(today, 'days');

        return {
            ...volunteer.toObject(),
            daysUntilBirthday
        }
    })

    // Sort upcoming birthdays by days remaining, then by name
    upcomingBirthdays.sort((a, b) => {
        const diff = a.daysUntilBirthday - b.daysUntilBirthday;
        if (diff !== 0) {
            return diff;
        } else {
            return a.name.localeCompare(b.name);
        }
    });

    return upcomingBirthdays
}


type OutstandingDocumentsResponse = {
    volunteer: {
        _id: mongoose.Types.ObjectId;
        name: string;
        isArchived: boolean;
    };
    outstandingDocuments: IVolunteerDocument[];
    missingDocuments: DocumentDocument[];
}

/**
 * Finds outstanding documents for all volunteers
 * @returns A Promise that resolves to an array of OutstandingDocumentsResponse objects
 * @throws {HttpError} If no documents are found or no volunteers are found 
 */
const findOutstandingDocuments = async function (): Promise<OutstandingDocumentsResponse[]> {
    const documents = await Document.find({})

    if (documents.length === 0) {
        throw createHttpError(HttpStatusCode.NotFound, "No Documents Found For Finding Outstanding Documents")
    }

    const volunteers = await Volunteer.find({}).sort({ startDate: 1 })

    if (!volunteers) {
        throw createHttpError(HttpStatusCode.NotFound, "No Volunteers To Find Outstanding Documents")
    }

    const volunteersWithOutstandingDocuments = volunteers.map(async volunteer => {
        const outstandingDocuments = await volunteer.findNotProvidedDocuments()
        const missingDocuments = await volunteer.findMissingDocuments(documents)
        return {
            volunteer: {
                _id: volunteer._id,
                name: volunteer.name,
                isArchived: volunteer.isArchived
            },
            outstandingDocuments: outstandingDocuments,
            missingDocuments: missingDocuments
        }
    })

    return Promise.all(volunteersWithOutstandingDocuments)
}

type UpcomingAwardsResponse = {
    volunteer: {
        _id: mongoose.Types.ObjectId;
        name: string;
        isArchived: boolean;
    };
    upcomingAwards: IVolunteerAward[];
    awardsNotGiven: IVolunteerAward[];
}

/**
 * Finds upcoming awards for all volunteers based on a given days threshold
 * @returns A Promise that resolves to an array of UpcomingAwardsResponse objects,
 *          where volunteers with no upcoming awards are filtered out
 * @throws {HttpError} If the daysThreshold is less than 0 or no awards are found
 */
const findUpcomingAwards = async function (daysThreshold: number): Promise<UpcomingAwardsResponse[]> {
    if (daysThreshold < 0) {
        throw createHttpError(HttpStatusCode.BadRequest, "daysThreshold must be greater than or equal to 0")
    }

    const volunteers = await Volunteer.find({})

    const awards = await Award.find({})

    if (awards.length === 0) {
        throw createHttpError(HttpStatusCode.NotFound, "No Awards Found For Finding Upcoming Awards")
    }

    const upcomingAwardsVolunteerPromises = volunteers.map(async (volunteer) => {
        const upcomingAwards = await volunteer.findUpcomingAwards(awards, daysThreshold);
        const awardsNotGiven = await volunteer.findAwardsNotGiven(awards);
        return {
            volunteer: {
                _id: volunteer._id,
                name: volunteer.name,
                isArchived: volunteer.isArchived
            },
            upcomingAwards,
            awardsNotGiven
        };
    });

    const upcomingAwardsForVolunteers = await Promise.all(upcomingAwardsVolunteerPromises);

    return upcomingAwardsForVolunteers.filter(volunteer => volunteer.upcomingAwards.length > 0 || volunteer.awardsNotGiven.length > 0);
}

/**
 * Finds upcoming awards for a volunteer based on the given volunteer ID and days threshold.
 * @param volunteerId - The ObjectID of the volunteer.
 * @param daysThreshold - The threshold in days to consider an award as upcoming.
 * @returns A promise that resolves to an UpcomingAwardsResponse object containing the volunteer information, upcoming awards, and awards not given.
 * @throws {HttpError} If the daysThreshold is less than 0, no awards are found, or the volunteer is not found.
 */
const findUpcomingAwardsForVolunteer = async function (volunteerId: mongoose.Types.ObjectId, daysThreshold: number): Promise<UpcomingAwardsResponse> {
    if (daysThreshold < 0) {
        throw createHttpError(HttpStatusCode.BadRequest, "daysThreshold must be greater than or equal to 0")
    }

    const awards = await Award.find({})

    if (awards.length === 0) {
        throw createHttpError(HttpStatusCode.NotFound, "No Awards Found For Finding Upcoming Awards");
    }

    const volunteer = await Volunteer.findOne({ _id: volunteerId })

    if (!volunteer) {
        throw createHttpError(HttpStatusCode.NotFound, "Volunteer Not Found");
    }

    const upcomingAwards = await volunteer.findUpcomingAwards(awards, daysThreshold)
    const awardsNotGiven = await volunteer.findAwardsNotGiven(awards)

    return {
        volunteer: {
            _id: volunteer._id,
            name: volunteer.name,
            isArchived: volunteer.isArchived
        },
        upcomingAwards,
        awardsNotGiven
    };
}

/**
 * Updates the training of all volunteers, based the completed date and current date
 * @returns A promise that resolves to an array of volunteers with the updated training
 */
const updateOverdueTraining = async function (): Promise<IVolunteer[]> {
    const allTraining = await Training.find()
    const volunteers = await Volunteer.find({}).select('_id name training')
    const volunteersWithUpdateTraining = volunteers.map(async (volunteer) => {
        const updatedTraining = await volunteer.updateOverdueTraining(allTraining)
        volunteer.training = updatedTraining
        const updatedVolunteer = await volunteer.save()
        return updatedVolunteer
    })
    return Promise.all(volunteersWithUpdateTraining)
}

type ImportVolunteersResponse = {
    volunteersFromData: CreateVolunteerFromDataResponse[];
    canImport: boolean;
}

/**
 * Imports volunteers from a CSV file.
 * @param csvFile - The parsed CSV file containing volunteer data (excluding headers).
 * @returns A promise that resolves to an ImportVolunteerResponse object containing the imported volunteers and import status.
 */
const importVolunteers = async function (csvFile: string[][]): Promise<ImportVolunteersResponse> {
    const volunteersFromData = await Promise.all(csvFile.map(async (volunteer) => {
        return await createVolunteerFromData(volunteer)
    }))

    const volunteersWithErrors = volunteersFromData.filter(volunteer => volunteer.errors.length > 0)

    if (volunteersWithErrors.length === 0) {
        return {
            volunteersFromData,
            canImport: true
        }
    } else {
        return {
            volunteersFromData,
            canImport: false
        }
    }
}

type CreateError = {
    message: string;
    type: string;
    field: string; 
}

type CreateVolunteerFromDataResponse = {
    volunteer: Partial<IVolunteer>;
    errors: CreateError[];
}

/**
 * Creates a volunteer from a single row of data from the CSV file.
 * @param volunteer A single volunteer from the CSV file
 * @returns A promise that resolves to a CreateVolunteerFromDataResponse object containing the created volunteer and any errors.
 */
const createVolunteerFromData = async function (volunteer: string[]): Promise<CreateVolunteerFromDataResponse> {
    const START_OF_AWARDS_INDEX = 9
    const END_OF_AWARDS_INDEX = 33

    enum VolunteerFields {
        Name = 0,
        StartDate = 1,
        BreakDuration = 2,
        Role = 3,
        ReferenceCheckOne = 4,
        ReferenceCheckTwo = 5,
        PhotoConsent = 6,
        Induction = 7,
        Birthday = 8,
        FoodHygieneLvl2 = 37,
        FoodHygieneLvl3 = 38,
        Naloxone = 39,
        SafegaurdingTraining = 40,
        FirstAidTraining = 41,
        Archived = 46
    }

    const errors = [] as CreateError[]
    const newVolunteer = {} as Partial<IVolunteer>

    const handleName = async (name: string) => {    
        const nameError = await validateName(name)
        if (nameError) {
            errors.push(nameError)
        }
        newVolunteer.name = name
    }

    async function handleStartDate(startDate: string) {
        const startDateError = await validateStartDate(startDate)
        if (startDateError) {
            errors.push(startDateError)
        }
    
        if (!startDateError) {
            const formattedStartDate = moment.utc(startDate, 'DD-MM-YYYY').startOf('day')
            newVolunteer.startDate = formattedStartDate.toDate()
        }    
    }

    async function handleIsArchived(isArchived: string) {
        if (isArchived.toLowerCase() !== 'y' && isArchived.toLowerCase() !== 'n' && isArchived !== '') {
            errors.push({
                message: `${isArchived} is not a valid value for isArchived. Must be either y or n`,
                type: 'formatError',
                field: 'isArchived'
            })
        }
        if (isArchived === '') {
            newVolunteer.isArchived = false
        } else {
            newVolunteer.isArchived = isArchived.toLowerCase() === 'y'
        }
    }

    async function handleBreakDuration(breakDuration: string) {
        const breakDurationError = await validateBreakDuration(breakDuration)
        if (breakDurationError) {
            errors.push(breakDurationError)
        } else {
            const formattedBreakDuration = parseInt(breakDuration)
            newVolunteer.breakDuration = formattedBreakDuration
        }
    }

    async function handleRole(role: string) {
        if (!newVolunteer.roles) {
            newVolunteer.roles = []
        }

        // Split roles by / and remove any empty strings from the array
        const roles = role.split('/').map(role => role.trim()).filter(role => role !== '')

        for (const extractedRole of roles) {

            const roleError = await validateRole(extractedRole)
            if (roleError) {
                errors.push(roleError)
            }

            const foundRole = await Role.findOne({ name: extractedRole })
            if (foundRole) {
                newVolunteer.roles.push({
                    roleId: foundRole._id,
                    name: foundRole.name
                })
            }
        }
    }

    async function handleDocument(documentName: string, provided: string) {
        if (!newVolunteer.documents) {
            newVolunteer.documents = []
        }

        const documentDoc = await Document.findOne({ name: documentName })
        if (!documentDoc) {
            throw createHttpError(HttpStatusCode.NotFound, `${documentName} Document Not Found`)
        } else {
            const isProvided = provided.toLowerCase() === 'y'
            if (isProvided) {
                newVolunteer.documents.push({
                    documentId: documentDoc._id,
                    name: documentDoc.name,
                    isProvided: true
                })
            }
        }
    }

    async function handleBirthday(birthday: string) {
        const birthdayError = await validateBirthday(birthday)
        if (birthdayError) {
            errors.push(birthdayError)
        } else {
            const formattedBirthday = formatDate(birthday)
            newVolunteer.birthday = moment.utc(formattedBirthday, 'DD MMMM YYYY').startOf('day').toDate()
        } // Ignore else - birthday is null if error
    }

    async function handleAwards() {
        const fetchedAwards = await Award.find({}).sort({ requiredServiceLength: 1 })
        if (fetchedAwards.length === 0) {
            throw createHttpError(HttpStatusCode.NotFound, 'No Awards Found')
        }

        if (!newVolunteer.awards) {
            newVolunteer.awards = []
        }

        // Adds awards that are achieved before today and adjusts based on if they have been given
        let currentAwardIndex = 0
        for (let i = START_OF_AWARDS_INDEX; i <= END_OF_AWARDS_INDEX; i += 4) {
            const award = fetchedAwards[currentAwardIndex]
            const achievedDate = volunteer[i]
            const isGiven = volunteer[i + 3].toLowerCase() === 'y'
            if (achievedDate === '') {
                errors.push({
                    message: `Achieved Date for ${award.name} is missing`,
                    type: 'missingValue',
                    field: award.name
                })
            } else {
                if (!moment(achievedDate, 'DD-MM-YYYY').isValid()) {
                    errors.push({
                        message: `${achievedDate} is an invalid achieved date for ${award.name}. Check it is in the format DD/MM/YYYY`,
                        type: 'formatError',
                        field: award.name
                    })
                    newVolunteer.awards.push({
                        awardId: award._id,
                        name: award.name,
                        achievedDate: null,
                        givenDate: null,
                        isGiven: false
                    })
                } else if (moment(achievedDate, 'DD-MM-YYYY').isBefore(moment().startOf('day'))) {
                    // dates are provided into the future so need to only include the ones before today
                    const formattedAchievedDate = moment.utc(volunteer[i], 'DD-MM-YYYY').startOf('day')
                    if (isGiven) {
                        newVolunteer.awards.push({
                            awardId: award._id,
                            name: award.name,
                            achievedDate: formattedAchievedDate.toDate(),
                            givenDate: formattedAchievedDate.toDate(),
                            isGiven: true
                        })
                    } else {
                        // errors.push({
                        //     message: `${award.name} has been achieved but has not been given`,
                        //     type: 'notGiven',
                        //     field: award.name
                        // })
                        newVolunteer.awards.push({
                            awardId: award._id,
                            name: award.name,
                            achievedDate: formattedAchievedDate.toDate(),
                            givenDate: null,
                            isGiven: false
                        })
                    }
                }
            }
            currentAwardIndex++
        }
    }

    async function handleTraining(trainingName: string, trainingDate: string) {
        if (!newVolunteer.training) {
            newVolunteer.training = []
        }

        const trainingDoc = await Training.findOne({ name: trainingName })
        if (!trainingDoc) {
            throw createHttpError(HttpStatusCode.NotFound, `${trainingName} Training Document Not Found`)
        } else {
            if (trainingDate !== '') {
                let completedOn = null
                if (!moment(trainingDate, 'DD-MM-YYYY').isValid()) {
                    errors.push({
                        message: `(${trainingName}) ${trainingName} is an invalid training date. Check it is in the format DD/MM/YYYY`,
                        type: 'formatError',
                        field: trainingName
                    })
                } else {
                    completedOn = moment.utc(trainingDate, 'DD-MM-YYYY').startOf('day').toDate()
                }

                newVolunteer.training.push({
                    trainingId: trainingDoc._id,
                    name: trainingDoc.name,
                    completedOn: completedOn,
                    needsRetraining: false
                })
            }
        }
    }

    await handleName(volunteer[VolunteerFields.Name])

    await handleStartDate(volunteer[VolunteerFields.StartDate])

    await handleIsArchived(volunteer[VolunteerFields.Archived])

    await handleBreakDuration(volunteer[VolunteerFields.BreakDuration])

    await handleRole(volunteer[VolunteerFields.Role])

    await handleDocument('Reference Check One', volunteer[VolunteerFields.ReferenceCheckOne])
    await handleDocument('Reference Check Two', volunteer[VolunteerFields.ReferenceCheckTwo])
    await handleDocument('Photo Consent', volunteer[VolunteerFields.PhotoConsent])
    await handleDocument('Induction', volunteer[VolunteerFields.Induction])

    await handleBirthday(volunteer[VolunteerFields.Birthday])

    await handleAwards()

    await handleTraining('Food Hygiene Lvl 2', volunteer[VolunteerFields.FoodHygieneLvl2])
    await handleTraining('Food Hygiene Lvl 3', volunteer[VolunteerFields.FoodHygieneLvl3])
    await handleTraining('Naloxone', volunteer[VolunteerFields.Naloxone])
    await handleTraining('Safeguarding and Values', volunteer[VolunteerFields.SafegaurdingTraining])
    await handleTraining('First Aid', volunteer[VolunteerFields.FirstAidTraining])

    return {
        volunteer: newVolunteer,
        errors: errors
    }
}

/**
 * Validates the name of a volunteer.
 * @param name - The name to be validated.
 * @returns A validation error object if the name is empty or already exists, otherwise null.
 */
const validateName = async (name: string) => {
    if (name === '') {
        throw createHttpError(HttpStatusCode.BadRequest, 'Name is missing, cannot create volunteer')
    }

    const foundVolunteer = await Volunteer.findOne({ name })
    if (foundVolunteer) {
        return {
            message: `${name} already exists. Cannot create duplicate volunteer`,
            type: 'duplicateVolunteer',
            field: name
        }
    }

    return null
}

/**
 * Validates the start date.
 * @param startDate - The start date to validate.
 * @returns A promise that resolves to a CreateError object if the start date is invalid or missing, otherwise null.
 */
const validateStartDate = async (startDate: string): Promise<CreateError | null> => {
    if (startDate === '') {
        return {
            message: 'Start Date is missing',
            type: 'missingValue',
            field: 'startDate'
        }
    } else if (!moment(startDate, 'DD-MM-YYYY').isValid()) {
        return {
            message: `${startDate} is an invalid start date. Check it is in the format DD/MM/YYYY`,
            type: 'formatError',
            field: 'startDate'
        }
    }

    return null
}

/**
 * Validates the break duration.
 * @param breakDurationString - The break duration as a string.
 * @returns A Promise that resolves to a CreateError object if the break duration is invalid, or null if it is valid.
 */
const validateBreakDuration = async (breakDurationString: string): Promise<CreateError | null> => {
    const breakDuration = parseInt(breakDurationString)
    if (isNaN(breakDuration)) {
        return {
            message: 'Break duration is missing or is not a number',
            type: 'missingValue',
            field: 'breakDuration'
        }
    } else if (breakDuration < 0) {
        return {
            message: `Break duration must be greater than or equal to 0. Was given ${breakDuration}`,
            type: 'formatError',
            field: 'breakDuration'
        }
    }

    return null
}

/**
 * Validates a role by checking if it exists in the database.
 * @param role - The role to be validated.
 * @returns A Promise that resolves to a CreateError object if the role is invalid or missing, otherwise null.
 */
const validateRole = async (role: string): Promise<CreateError | null> => {
    const foundRole = await Role.findOne({ name: role })
    if (role === '') {
        return {
            message: 'Role is missing',
            type: 'missingValue',
            field: 'roles'
        }
    } else if (!foundRole) {
        return {
            message: `${role} is not a valid role`,
            type: 'invalidRole',
            field: role
        }
    }

    return null
}

/**
 * Validates a birthday string.
 * @param birthday - The birthday string to validate.
 * @returns A Promise that resolves to a CreateError object if the birthday is invalid, or null if it is valid.
 */
const validateBirthday = async (birthday: string): Promise<CreateError | null> => {
    const formattedBirthday = formatDate(birthday)
    if (birthday === '') {
        return {
            message: 'Birthday is missing',
            type: 'missingValue',
            field: 'birthday'
        }
    } else if (formattedBirthday === null) {
        return {
            message: `${birthday} is an invalid birthday. Check it is in the format: Day Month`,
            type: 'formatError',
            field: 'birthday'
        }
    }

    return null
}

/**
 * Formats a date string into a specific format.
 * @param dateString - The date string to be formatted.
 * @returns The formatted date string or null if the date format is invalid.
 */
const formatDate = function (dateString: string): (string | null) {
    const regex = /(\d{1,2})(?:st|nd|rd|th)?\s(\w+)|(\w+)\s(\d{1,2})(?:st|nd|rd|th)?/; // Updated regex pattern
    const match = dateString.match(regex);

    if (match) {
        const day = match[1] || match[4];
        const month = match[2] || match[3];
        const currentYear = moment().year();
        return `${day} ${month} ${currentYear}`;
    } else {
        return null; // Handle invalid date formats
    }
}

export const volunteerController: VolunteerControllerType = {
    findAll,
    findUpcomingTraining,
    findUpcomingTrainingForVolunteer,
    findUpcomingBirthdays,
    findOutstandingDocuments,
    findUpcomingAwards,
    findUpcomingAwardsForVolunteer,
    updateOverdueTraining,
    importVolunteers
}
