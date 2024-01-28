import mongoose, { Schema } from "mongoose";
import moment from "moment";
import { DuplicateKeyError } from "../utils/errors/DuplicateKeyError";
import { DocumentDocument } from "./Document";
import { TrainingDocument } from "./Training";
import { AwardDocument } from "./Award";
import { calculateAchievedDate, calculateServiceTimeInMonths, getAwardById, hasAchievedAward, isRoleExcluded, isTrainingValid, trainingMatches } from './sharedUtils'

export interface IVolunteerTraining {
  [x: string]: any;
  trainingId: mongoose.Types.ObjectId,
  name: string,
  completedOn: Date | null,
  needsRetraining: boolean
}

const trainingSchema = new Schema<IVolunteerTraining>({
  trainingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Training',
    required: [true, 'Training ID is required']
  },
  name: {
    type: String,
    required: [true, 'Training name is required']
  },
  completedOn: {
    type: Date,
    required: [true, 'Training completion date is required']
  },
  needsRetraining: {
    type: Boolean,
    required: [true, 'Needs retraining is required']
  }
});

export interface IVolunteerDocument {
  documentId: mongoose.Types.ObjectId,
  name: string,
  isProvided: boolean
}

const documentSchema = new Schema<IVolunteerDocument>({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document'
  },
  name: {
    type: String,
    required: true
  },
  isProvided: {
    type: Boolean,
    default: false,
    required: true
  }
})

export interface IVolunteerAward {
  awardId: mongoose.Types.ObjectId,
  name: string,
  achievedDate: Date | null,
  givenDate: Date | null,
  isGiven: boolean
}

const awardSchema = new Schema<IVolunteerAward>({
  awardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Award'
  },
  name: {
    type: String,
    required: true
  },
  achievedDate: {
    type: Date,
    required: true
  },
  givenDate: {
    type: Date
  },
  isGiven: {
    type: Boolean,
    default: false,
    required: true
  }
});

export interface IVolunteerRole {
  roleId: mongoose.Types.ObjectId,
  name: string
}

const roleSchema = new Schema<IVolunteerRole>({
  roleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role'
  },
  name: {
    type: String,
    required: true
  }
});

export interface IVolunteer {
  name: string,
  startDate: Date,
  birthday: Date,
  breakDuration: number,
  isArchived: boolean,
  roles: IVolunteerRole[],
  documents: IVolunteerDocument[],
  awards: IVolunteerAward[],
  training: IVolunteerTraining[]
}

interface UpdateVolunteer {
  name?: string,
  startDate?: Date,
  birthday?: Date,
  breakDuration?: number,
  isArchived?: boolean,
  roles?: IVolunteerRole[],
  documents?: IVolunteerDocument[],
  awards?: IVolunteerAward[],
  training?: IVolunteerTraining[]
}

interface IVolunteerMethods {
  findMissingDocuments(fetchedDocuments: DocumentDocument[]): Promise<DocumentDocument[]>,
  findNotProvidedDocuments(): Promise<IVolunteerDocument[]>,
  updateOverdueTraining(training: TrainingDocument[]): Promise<IVolunteerTraining[]>,
  findMissingTraining(training: TrainingDocument[]): Promise<MissingTrainingResponse[]>,
  findOverdueTraining(training: TrainingDocument[], daysThreshold: number): Promise<OverdueTrainingResponse[]>,
  findUpcomingAwards(awards: AwardDocument[], daysThreshold: number): Promise<IVolunteerAward[]>,
  findAwardsNotGiven(awards: AwardDocument[]): Promise<IVolunteerAward[]>,
  updateUpcomingAwards(awards: AwardDocument[]): Promise<IVolunteerAward[]>,
}

interface VolunteerModel extends mongoose.Model<IVolunteer, {}, IVolunteerMethods> {
  updateOverdueTraining(training: TrainingDocument[]): Promise<IVolunteer[]>,
  updateUpcomingAwards(awards: AwardDocument[]): Promise<IVolunteer[]>,
}

export type MissingTrainingResponse = {
  trainingId: mongoose.Types.ObjectId,
  name: string
}

export type OverdueTrainingResponse = IVolunteerTraining & {
  dateDue: Date
}

const volunteerSchema = new Schema<IVolunteer, VolunteerModel, IVolunteerMethods>({
  name: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  birthday: {
    type: Date,
    required: true
  },
  breakDuration: {
    type: Number,
    default: 0,
    required: true
  },
  isArchived: {
    type: Boolean,
    default: false,
    required: true
  },
  roles: {
    type: [roleSchema],
    required: true
  },
  documents: {
    type: [documentSchema],
    required: true
  },
  awards: {
    type: [awardSchema],
    required: true,
  },
  training: {
    type: [trainingSchema],
    required: true
  }
});

type VolunteerDocument = (mongoose.Document<unknown, {}, IVolunteer> & Omit<IVolunteer & {_id: mongoose.Types.ObjectId;}, keyof IVolunteerMethods> & IVolunteerMethods)

/**
 * Validates that the volunteer name is unique before creating a new volunteer.
 */
volunteerSchema.pre('save', async function (next) {
  const existingVolunteer = await this.model('Volunteer').findOne({ 
    _id: { $ne: this._id }, // Exclude the current document
    name: { $regex: new RegExp(`^${this.name}$`, 'i') } 
  })
  if (existingVolunteer) {
    return next(new DuplicateKeyError('A Volunteer with the same name already exists.'));
  }
  next()
});

/**
 * Validates that the volunteer name is unique before updating a volunteer.
 * Updates the name field of all the awards in the Volunteer schema if the volunteer name field has been modified.
 */
volunteerSchema.pre('findOneAndUpdate', async function (next) {
  const volunteerToUpdate = await this.model.findOne(this.getQuery()) as VolunteerDocument;

  if (!volunteerToUpdate) {
    return next(new mongoose.Error.DocumentNotFoundError('No Volunteer found with that ID'));
  }

  const updateFields = this.getUpdate() as UpdateVolunteer; // Can be missing fields

  if (updateFields.name !== volunteerToUpdate.name) {
    const existingVolunteer = await this.model.findOne({
      _id: { $ne: volunteerToUpdate._id }, // Exclude the current document
      name: { $regex: new RegExp(`^${updateFields.name}$`, 'i') } 
    })
    if (existingVolunteer) {
      return next(new DuplicateKeyError('A Volunteers with the same name already exists.'));
    }
  }

  // Apply the update to a temporary document to avoid modifying the original document
  const volunteerWithUpdates = { ...volunteerToUpdate.toObject(), ...this.getUpdate() };

  // Create a new document instance with the updated fields
  const updatedDoc = new this.model(volunteerWithUpdates);

  // Validate the updated document against the schema
  await updatedDoc.validate();

  if (updateFields.awards) {
    // Loop through the awards in the volunteer update
    updateFields.awards.forEach(award => {
      // If the givenDate is set to a date, isGiven is set to true
      if (moment(award.givenDate).isValid()) {
        award.isGiven = true
      } else { // Set isGiven to false in case it was already true but the givenDate is set to null
        award.isGiven = false
      }
    })
  }
  next();
});

/**
 * Finds the documents that are missing from the volunteer's documents array
 * @param this - The volunteer document
 * @param fetchedDocuments - The documents fetched from the database
 * @returns {Promise<DocumentDocument[]>}The documents that are missing from the volunteer's documents array
 */
volunteerSchema.methods.findMissingDocuments = async function (this: IVolunteer, fetchedDocuments): Promise<DocumentDocument[]> {
  // Get the volunteers document ids as strings
  const volunteerDocumentIds = this.documents.map((document) => {
    return document.documentId.toString()
  })
  // Filter out the documents that are in the volunteer's documents array already
  const missingDocuments = fetchedDocuments.filter(document => !volunteerDocumentIds.includes(document._id.toString()))
  return missingDocuments
}

/**
 * Finds the documents that are not provided
 * @param this - The volunteer document
 * @returns {Promise<IVolunteerDocument[]>}The documents that are not provided
 */
volunteerSchema.methods.findNotProvidedDocuments = async function (this: IVolunteer): Promise<IVolunteerDocument[]> {
  // Filter out the documents that are provided
  const outstandingDocuments = this.documents.filter(document => document.isProvided === false)
  // If there are any outstanding documents, add the volunteer to the array
  return outstandingDocuments
}

/**
 * Updates the volunteers with their training updated
 * @param training - The training fetched from the database
 * @returns {Promise<IVolunteer[]>} - The volunteers with their training updated
 */
volunteerSchema.statics.updateOverdueTraining = async function (training: TrainingDocument[]): Promise<IVolunteer[]> {
  let volunteers = await this.find({}).select('_id name training').exec()
  return Promise.all(volunteers.map(async (volunteer) => {
    const updatedTraining = await volunteer.updateOverdueTraining(training)
    volunteer.training = updatedTraining
    const updatedVolunteer = await volunteer.save()
    return updatedVolunteer
  }))
}

/**
 * Updates the volunteer's training with the needsRetraining property set to true if the training is not valid
 * @param this - The volunteer document
 * @param training - The training fetched from the database
 * @returns {Promise<IVolunteerTraining[]>} - The volunteer's training with the needsRetraining property set to true if the training is not valid
 */
volunteerSchema.methods.updateOverdueTraining = async function (this: IVolunteer, training): Promise<IVolunteerTraining[]> {
  const addOverdueTraining = (training: TrainingDocument[]) => {
    let overdueTraining = [] as IVolunteerTraining[]
    // Loop through the volunteer's training
    this.training.forEach(volunteerTraining => {
      // Loop through the training fetched from the database
      training.forEach(fetchedTraining => {
        // If the loops are on the same training (based on the training id)
        if (trainingMatches(volunteerTraining, fetchedTraining)) {
          // If training is added to the array no matter what
          if (!isTrainingValid(volunteerTraining, fetchedTraining, 0)) {
            // If the training is not valid, it is added with the needsRetraining property set to true
            overdueTraining.push({
              trainingId: volunteerTraining.trainingId,
              name: volunteerTraining.name,
              completedOn: volunteerTraining.completedOn,
              needsRetraining: true
            })
          } else {
            // If the training is valid, it is added with the needsRetraining property set to false
            overdueTraining.push({
              trainingId: volunteerTraining.trainingId,
              name: volunteerTraining.name,
              completedOn: volunteerTraining.completedOn,
              needsRetraining: false
            })
          }
        }
      })
    })
    return overdueTraining
  }

  return addOverdueTraining(training)
}

/**
 * Finds the training that is missing from the volunteer's training array
 * @param this - The volunteer document
 * @param training - The training fetched from the database
 * @returns {Promise<MissingTrainingResponse[]>}The training that is missing from the volunteer's training array
 */
volunteerSchema.methods.findMissingTraining = async function (this: IVolunteer, training): Promise<MissingTrainingResponse[]> {
  let missingTraining = [] as MissingTrainingResponse[]
  // Loop through the fetched training
  training.forEach(fetchedTraining => {
    // Assume the volunteer does not have the current training
    let volunteerHasTraining = false
    // Loop through the volunteer's training
    this.training.forEach((volunteerTraining) => {
      // If the volunteer has the training, then set the flag to true
      if (trainingMatches(volunteerTraining, fetchedTraining)) {
        volunteerHasTraining = true;
      }
    })
    // If the volunteer does not have the training and their roles do not exclude the need for this training
    if (!volunteerHasTraining && fetchedTraining && !isRoleExcluded(this.roles, fetchedTraining.excludedRoles)) {
      missingTraining.push(
        {
          trainingId: fetchedTraining._id,
          name: fetchedTraining.name,
        })
    }
  })
  return missingTraining
}

/**
 * Finds the training that is overdue for the volunteer
 * @param this - The volunteer document
 * @param training - The training fetched from the database
 * @param daysThreshold - The number of days to add to the current date
 * @returns {Promise<OverdueTrainingResponse[]>}The training that is overdue for the volunteer
 */
volunteerSchema.methods.findOverdueTraining = async function (this: IVolunteer, training, daysThreshold): Promise<OverdueTrainingResponse[]> {
  let overdueTraining = [] as OverdueTrainingResponse[]
  // Loop through the volunteer's training
  this.training.forEach((volunteerTraining) => {
    // Loops through the fetched training
    training.forEach(fetchedTraining => {
      // If the loops are on the same training element (based on the training id)
      if (trainingMatches(volunteerTraining, fetchedTraining)) {
        // If the training is not valid and volunteer's role require the training (not excluded)
        // then add the training to the array
        if (fetchedTraining && !isTrainingValid(volunteerTraining, fetchedTraining, daysThreshold) &&
          !isRoleExcluded(this.roles, fetchedTraining.excludedRoles)) {

          const dateDue = moment(volunteerTraining.completedOn).add(fetchedTraining.renewalFrequency, 'years')
          overdueTraining.push({
            trainingId: volunteerTraining.trainingId,
            name: volunteerTraining.name,
            completedOn: volunteerTraining.completedOn,
            needsRetraining: volunteerTraining.needsRetraining,
            dateDue: dateDue.toDate()
          })
        }
      }
    })
  })
  return overdueTraining
}

/**
 * Finds the awards that are upcoming for the volunteer
 * @param this - The volunteer document
 * @param awards - The awards fetched from the database
 * @param daysThreshold - The number of days to add to the current date
 * @returns {Promise<IVolunteerAward[]>}The awards that are upcoming for the volunteer
 */
volunteerSchema.methods.findUpcomingAwards = async function (this: IVolunteer, awards, daysThreshold): Promise<IVolunteerAward[]> {
  const serviceTimeInMonths = calculateServiceTimeInMonths(this.startDate, this.breakDuration, daysThreshold)
  let upcomingAwards = [] as IVolunteerAward[]
  awards.forEach(award => {
    if ((award.requiredServiceLength <= serviceTimeInMonths) && !hasAchievedAward(this.awards, award._id)) {
      const achievedDate = calculateAchievedDate(this.startDate, this.breakDuration, award.requiredServiceLength)
      upcomingAwards.push({
        awardId: award._id,
        name: award.name,
        achievedDate: achievedDate,
        givenDate: null,
        isGiven: false
      })
    }
  });
  return upcomingAwards
}

/**
 * Finds the awards that are not given for the volunteer
 * @param this - The volunteer document
 * @param awards - The awards fetched from the database
 * @returns {Promise<IVolunteerAward[]>}The awards that are not given for the volunteer
 */
volunteerSchema.methods.findAwardsNotGiven = async function (this: IVolunteer, awards): Promise<IVolunteerAward[]> {
  let notGivenAwards = [] as IVolunteerAward[]
  this.awards.forEach(achievedAward => {
    if (!achievedAward.isGiven) {
      const award = getAwardById(awards, achievedAward.awardId)
      if (!award) {
        throw new Error('Award not found')
        throw new Error(`Award (${achievedAward.name}) not found`)
      }
      const achievedDate = calculateAchievedDate(this.startDate, this.breakDuration, award.requiredServiceLength)
      notGivenAwards.push({
        awardId: achievedAward.awardId,
        name: achievedAward.name,
        givenDate: null,
        isGiven: false,
        achievedDate: achievedDate
      })
    }
  })
  return notGivenAwards
}

/**
 * Updates the awards that are upcoming at the time of the call (called on all volunteers)
 * @param awards - The awards fetched from the database
 * @returns {Promise<IVolunteer[]>}The volunteers with their awards updated
 */
volunteerSchema.statics.updateUpcomingAwards = async function (awards): Promise<IVolunteer[]> {
  const volunteers = await this.find({})

  const updatedVolunteers = await Promise.all(volunteers.map(async (volunteer) => {
    let updatedAwards = await volunteer.updateUpcomingAwards(awards)
    if (updatedAwards.length > 0) {
      volunteer.awards = updatedAwards
      return volunteer
    }
  }))

  return updatedVolunteers.filter(volunteer => volunteer !== undefined) as IVolunteer[]
}

/**
 * Updates the awards that are upcoming for the volunteer
 * @param this - The volunteer document
 * @param awards - The awards fetched from the database
 * @todo Any awards which have a given date that is valid should have the isGiven field set to true
 * @returns {Promise<IVolunteerAward[]>}The awards that are upcoming for the volunteer
 */
volunteerSchema.methods.updateUpcomingAwards = async function (this: IVolunteer, awards): Promise<IVolunteerAward[]> {
  let upcomingAwards = [] as IVolunteerAward[]

  const addAwardsNotGiven = () => {
    this.awards.forEach(achievedAward => {
      if (!achievedAward.isGiven) {
        let correspondingAward = getAwardById(awards, achievedAward.awardId)
        if (!correspondingAward) {
          throw new Error('Award not found')
          throw new Error(`Award (${achievedAward.name}) not found`)
        }
        const achievedDate = calculateAchievedDate(this.startDate, this.breakDuration, correspondingAward.requiredServiceLength)
        upcomingAwards.push({
          awardId: achievedAward.awardId,
          name: achievedAward.name,
          givenDate: null,
          isGiven: false,
          achievedDate: achievedDate
        })
      }
    })
  }

  const addUpcomingAwards = () => {
    const serviceTimeInMonths = calculateServiceTimeInMonths(this.startDate, this.breakDuration, 0)
    awards.forEach(award => {
      if ((award.requiredServiceLength <= serviceTimeInMonths) && !hasAchievedAward(this.awards, award._id)) {
        const achievedDate = calculateAchievedDate(this.startDate, this.breakDuration, award.requiredServiceLength)
        upcomingAwards.push(
          {
            awardId: award._id,
            name: award.name,
            achievedDate: achievedDate,
            givenDate: null,
            isGiven: false
          }
        )
      }
    })
  }

  const addPreviousAwards = () => {
    this.awards.forEach(achievedAward => {
      let correspondingAward = getAwardById(awards, achievedAward.awardId)
      if (!correspondingAward) {
        throw new Error('Award not found')
        throw new Error(`Award (${achievedAward.name}) not found`)
      }
      if (hasAchievedAward(this.awards, correspondingAward._id) && achievedAward.isGiven === true) {
        upcomingAwards.push({
          awardId: achievedAward.awardId,
          name: achievedAward.name,
          givenDate: achievedAward.givenDate,
          isGiven: true,
          achievedDate: achievedAward.achievedDate
        })
      }
    })
  }

  addAwardsNotGiven()
  addUpcomingAwards()
  addPreviousAwards()

  return upcomingAwards
}

export const Volunteer = mongoose.model<IVolunteer, VolunteerModel>("Volunteer", volunteerSchema);