import moment from 'moment';
import { IVolunteer, IVolunteerAward, IVolunteerDocument, MissingTrainingResponse, OverdueTrainingResponse, Volunteer } from '../models/Volunteer';
import createHttpError, { HttpError } from 'http-errors';
import { Training } from '../models/Training';
import { Document, DocumentDocument } from '../models/Document';
import { Award } from '../models/Award';
import { Role } from '../models/Role';
import mongoose from 'mongoose';
import { HttpStatusCode } from 'axios';

type OutstandingDocumentsResponse = {
    volunteer: {
        _id: mongoose.Types.ObjectId;
        name: string;
        isArchived: boolean;
    };
    outstandingDocuments: IVolunteerDocument[];
    missingDocuments: DocumentDocument[];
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

type UpcomingBirthdayResponse = {
    _id: mongoose.Types.ObjectId;
    name: string;
    birthday: Date;
    daysUntilBirthday: number;
}

type CreateVolunteerFromDataResponse = {
    volunteer: Partial<IVolunteer>;
    errors: {
        message: string;
        type: string;
        field: string;
    }[];
}

type ImportVolunteersResponse = {
    volunteersFromData: CreateVolunteerFromDataResponse[];
    canImport: boolean;
}

type VolunteerControllerType = {
    findAll: () => Promise<IVolunteer[]>;
    findUpcomingTraining: (daysThreshold: number) => Promise<UpcomingTrainingResponse[]>;
    findUpcomingTrainingForVolunteer: (volunteerId: mongoose.Types.ObjectId, daysThreshold: number) => Promise<UpcomingTrainingResponse>;
    findUpcomingBirthdays: (daysThreshold: number) => Promise<UpcomingBirthdayResponse[]>;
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

/**
 * Finds upcoming birthdays for volunteers based on a given days threshold.
 * @param daysThreshold - Number of days to consider for upcoming birthdays
 * @returns A Promise that resolves to an array of UpcomingBirthdayResponse objects sorted by days remaining till birthday.
 * @throws {HttpError} If the daysThreshold is less than 0.
 */
const findUpcomingBirthdays = async function (daysThreshold: number): Promise<UpcomingBirthdayResponse[]> {
    if (daysThreshold < 0) {
        throw createHttpError(HttpStatusCode.BadRequest, "daysThreshold must be greater than or equal to 0")
    }

    const today = moment()
    const upcomingDate = moment().add(daysThreshold, 'days')
    const volunteers = await Volunteer.find({}).select('_id name birthday')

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

    // Sort upcoming birthdays by days remaining
    upcomingBirthdays.sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday);

    return upcomingBirthdays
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

// Throw errors if certain fields are missing
const createVolunteerFromData = async function (volunteer: string[]): Promise<CreateVolunteerFromDataResponse> {
    const startOfAwardsIndex = 9
    const endOfAwardsIndex = 33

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
        FirstAidTraining = 41 
    }

    const errors = []
    const newVolunteer = {} as Partial<IVolunteer>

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

    const nameError = await validateName(volunteer[VolunteerFields.Name])
    if (nameError) {
        errors.push(nameError)
    }

    newVolunteer.name = volunteer[VolunteerFields.Name]

    const validateStartDate = async (startDate: string) => {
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

    const startDateError = await validateStartDate(volunteer[VolunteerFields.StartDate])
    if (startDateError) {
        errors.push(startDateError)
    }

    if (!startDateError) {
        const startDate = moment.utc(volunteer[VolunteerFields.StartDate], 'DD-MM-YYYY').startOf('day')
        newVolunteer.startDate = startDate.toDate()
    }

    newVolunteer.isArchived = false

    const validateBreakDuration = async (breakDurationString: string) => {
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

    const breakDurationError = await validateBreakDuration(volunteer[VolunteerFields.BreakDuration])
    if (breakDurationError) {
        errors.push(breakDurationError)
    }

    if (!breakDurationError) {
        const breakDuration = parseInt(volunteer[VolunteerFields.BreakDuration])
        newVolunteer.breakDuration = breakDuration
    }

    newVolunteer.roles = []
    const foundRole = await Role.findOne({ name: volunteer[VolunteerFields.Role] })
    if (volunteer[VolunteerFields.Role] === '') {
        errors.push({
            message: 'Role is missing',
            type: 'missingValue',
            field: 'roles'
        })
    } else if (!foundRole) {
        errors.push({
            message: `${volunteer[VolunteerFields.Role]} is not a valid role`,
            type: 'invalidRole',
            field: volunteer[VolunteerFields.Role]
        })
    } else {
        newVolunteer.roles = [{
            roleId: foundRole._id,
            name: foundRole.name
        }]
    }

    newVolunteer.documents = []

    const referenceCheckOneDoc = await Document.findOne({ name: 'Reference Check One' })
    const referenceCheckTwoDoc = await Document.findOne({ name: 'Reference Check Two' })
    const photoConsentDoc = await Document.findOne({ name: 'Photo Consent' })
    const inductionDoc = await Document.findOne({ name: 'Induction' })

    if (!referenceCheckOneDoc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Reference Check One Document Not Found')
    } else {
        const referenceCheckOneProvided = volunteer[VolunteerFields.ReferenceCheckOne].toLowerCase() === 'y'
        if (referenceCheckOneProvided) {
            newVolunteer.documents.push({
                documentId: referenceCheckOneDoc._id,
                name: referenceCheckOneDoc.name,
                isProvided: true
            })
        }
    }

    if (!referenceCheckTwoDoc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Reference Check Two Document Not Found')
    } else {
        const referenceCheckTwoProvided = volunteer[VolunteerFields.ReferenceCheckTwo].toLowerCase() === 'y'
        if (referenceCheckTwoProvided) {
            newVolunteer.documents.push({
                documentId: referenceCheckTwoDoc._id,
                name: referenceCheckTwoDoc.name,
                isProvided: true
            })
        }
    }

    if (!photoConsentDoc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Photo Consent Document Not Found')
    } else {
        const photoConsentProvided = volunteer[VolunteerFields.PhotoConsent].toLowerCase() === 'y'
        if (photoConsentProvided) {
            newVolunteer.documents.push({
                documentId: photoConsentDoc._id,
                name: photoConsentDoc.name,
                isProvided: true
            })
        }
    }

    if (!inductionDoc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Induction Document Not Found')
    } else {
        const inductionProvided = volunteer[VolunteerFields.Induction].toLowerCase() === 'y'
        if (inductionProvided) {
            newVolunteer.documents.push({
                documentId: inductionDoc._id,
                name: inductionDoc.name,
                isProvided: true
            })
        }
    }

    const formattedBirthday = formatDate(volunteer[VolunteerFields.Birthday])
    if (volunteer[VolunteerFields.Birthday] === '') {
        errors.push({
            message: 'Birthday is missing',
            type: 'missingValue',
            field: 'birthday'
        })
        newVolunteer.birthday = new Date(0,0,1)
    } else if (formattedBirthday === null) {
        errors.push({
            message: `${volunteer[VolunteerFields.Birthday]} is an invalid birthday. Check it is in the format: Day Month`,
            type: 'formatError',
            field: 'birthday'
        })
        newVolunteer.birthday = new Date(0,0,1)
    } else {
        const birthday = moment.utc(formattedBirthday, 'DD MMMM YYYY').startOf('day')
        newVolunteer.birthday = birthday.toDate()
    }

    //Awards
    newVolunteer.awards = []

    const fetchedAwards = await Award.find({}).sort({ requiredServiceLength: 1 })
    if (fetchedAwards.length === 0) {
        throw createHttpError(HttpStatusCode.NotFound, 'No Awards Found')
    }

    // Adds awards that are achieved before today and adjusts based on if they have been given
    let currentAwardIndex = 0
    for (let i = startOfAwardsIndex; i <= endOfAwardsIndex; i += 4) {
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

    // Training
    newVolunteer.training = []

    const foodHygieneLvl2Doc = await Training.findOne({ name: 'Food Hygiene Lvl 2' })
    if (!foodHygieneLvl2Doc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Food Hygiene Lvl 2 Training Document Not Found')
    } else {
        if (volunteer[VolunteerFields.FoodHygieneLvl2] !== '') {
            if (!moment(volunteer[VolunteerFields.FoodHygieneLvl2], 'DD-MM-YYYY').isValid()) {
                errors.push({
                    message: `(Food Hygiene Lvl2) ${volunteer[VolunteerFields.FoodHygieneLvl2]} is an invalid training date. Check it is in the format DD/MM/YYYY`,
                    type: 'formatError',
                    field: 'Food Hygiene'
                })
                newVolunteer.training.push({
                    trainingId: foodHygieneLvl2Doc._id,
                    name: foodHygieneLvl2Doc.name,
                    completedOn: null,
                    needsRetraining: false
                })
            } else {
                newVolunteer.training.push({
                    trainingId: foodHygieneLvl2Doc._id,
                    name: foodHygieneLvl2Doc.name,
                    completedOn: moment.utc(volunteer[VolunteerFields.FoodHygieneLvl2], 'DD-MM-YYYY').startOf('day').toDate(),
                    needsRetraining: false
                })
            }
        }
    }

    const foodHygieneLvl3Doc = await Training.findOne({ name: 'Food Hygiene Lvl 3' })
    if (!foodHygieneLvl3Doc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Food Hygiene Lvl 3 Training Document Not Found')
    } else {
        if (volunteer[VolunteerFields.FoodHygieneLvl3] !== '') {
            if (!moment(volunteer[VolunteerFields.FoodHygieneLvl3], 'DD-MM-YYYY').isValid()) {
                errors.push({
                    message: `(Food Hygiene Lvl 3) ${volunteer[VolunteerFields.FoodHygieneLvl3]} is an invalid training date. Check it is in the format DD/MM/YYYY`,
                    type: 'formatError',
                    field: 'Food Hygiene'
                })
                newVolunteer.training.push({
                    trainingId: foodHygieneLvl3Doc._id,
                    name: foodHygieneLvl3Doc.name,
                    completedOn: null,
                    needsRetraining: false
                })
            } else {
                newVolunteer.training.push({
                    trainingId: foodHygieneLvl3Doc._id,
                    name: foodHygieneLvl3Doc.name,
                    completedOn: moment.utc(volunteer[VolunteerFields.FoodHygieneLvl3], 'DD-MM-YYYY').startOf('day').toDate(),
                    needsRetraining: false
                })
            }
        }
    }

    const naloxoneDoc = await Training.findOne({ name: 'Naloxone' })
    if (!naloxoneDoc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Naloxone Training Document Not Found')
    } else {
        if (volunteer[VolunteerFields.Naloxone] !== '') {
            if (!moment(volunteer[VolunteerFields.Naloxone], 'DD-MM-YYYY').isValid()) {
                errors.push({
                    message: `(Naloxone) ${volunteer[VolunteerFields.Naloxone]} is an invalid training date. Check it is in the format DD/MM/YYYY`,
                    type: 'formatError',
                    field: 'Naloxone'
                })
                newVolunteer.training.push({
                    trainingId: naloxoneDoc._id,
                    name: naloxoneDoc.name,
                    completedOn: null,
                    needsRetraining: false
                })
            } else {
                newVolunteer.training.push({
                    trainingId: naloxoneDoc._id,
                    name: naloxoneDoc.name,
                    completedOn: moment.utc(volunteer[VolunteerFields.Naloxone], 'DD-MM-YYYY').startOf('day').toDate(),
                    needsRetraining: false
                })
            }
        }
    }

    const safegaurdingTrainingDoc = await Training.findOne({ name: 'Safeguarding and Values' })
    if (!safegaurdingTrainingDoc) {
        throw createHttpError(HttpStatusCode.NotFound, 'Safeguarding Training Document Not Found')
    } else {
        if (volunteer[VolunteerFields.SafegaurdingTraining] !== '') {
            if (!moment(volunteer[VolunteerFields.SafegaurdingTraining], 'DD-MM-YYYY').isValid()) {
                errors.push({
                    message: `(Safeguarding) ${volunteer[VolunteerFields.SafegaurdingTraining]} is an invalid training date. Check it is in the format DD/MM/YYYY`,
                    type: 'formatError',
                    field: 'Safeguarding and Values'
                })
                newVolunteer.training.push({
                    trainingId: safegaurdingTrainingDoc._id,
                    name: safegaurdingTrainingDoc.name,
                    completedOn: null,
                    needsRetraining: false
                })
            } else {
                newVolunteer.training.push({
                    trainingId: safegaurdingTrainingDoc._id,
                    name: safegaurdingTrainingDoc.name,
                    completedOn: moment.utc(volunteer[VolunteerFields.SafegaurdingTraining], 'DD-MM-YYYY').startOf('day').toDate(),
                    needsRetraining: false
                })
            }
        }
    }

    const firstAidTrainingDoc = await Training.findOne({ name: 'First Aid' })
    if (!firstAidTrainingDoc) {
        throw createHttpError(HttpStatusCode.NotFound, 'First Aid Training Document Not Found')
    } else {
        if (volunteer[VolunteerFields.FirstAidTraining] !== '') {
            if (!moment(volunteer[VolunteerFields.FirstAidTraining], 'DD-MM-YYYY').isValid()) {
                errors.push({
                    message: `(First Aid) ${volunteer[VolunteerFields.FirstAidTraining]} is an invalid training date. Check it is in the format DD/MM/YYYY`,
                    type: 'formatError',
                    field: 'First Aid'
                })
                newVolunteer.training.push({
                    trainingId: firstAidTrainingDoc._id,
                    name: firstAidTrainingDoc.name,
                    completedOn: null,
                    needsRetraining: false
                })
            } else {
                newVolunteer.training.push({
                    trainingId: firstAidTrainingDoc._id,
                    name: firstAidTrainingDoc.name,
                    completedOn: moment.utc(volunteer[VolunteerFields.FirstAidTraining], 'DD-MM-YYYY').startOf('day').toDate(),
                    needsRetraining: false
                })
            }
        }
    }

    return {
        volunteer: newVolunteer,
        errors: errors
    }
}

const formatDate = function (dateString: string) {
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
