import mongoose, { Schema } from "mongoose";
import moment from "moment";
import { DuplicateKeyError } from "../utils/errors/DuplicateKeyError";
import { DocumentDocument } from "./Document";
import { IExcludedRole, TrainingDocument } from "./Training";
import { AwardDocument } from "./Award";

export interface IVolunteerTraining {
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

volunteerSchema.pre('save', async function (next) {
  const existingVolunteer = await this.model('Volunteer').findOne({ name: { $regex: new RegExp(`^${this.name}$`, 'i') } });
  if (existingVolunteer) {
    return next(new DuplicateKeyError('A Volunteer with the same name already exists.'));
  }
  next();
});

volunteerSchema.pre('findOneAndUpdate', async function (next) {
  const volunteerToUpdate = await this.model.findOne(this.getQuery()) as VolunteerDocument;

  if (!volunteerToUpdate) {
    return next(new mongoose.Error.DocumentNotFoundError('No Volunteer found with that ID'));
  }

  const updateFields = this.getUpdate() as UpdateVolunteer; // Can be missing fields

  if (updateFields.name !== volunteerToUpdate.name) {
    const existingVolunteer = await this.model.findOne({ name: { $regex: new RegExp(`^${updateFields.name}$`, 'i') } })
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

volunteerSchema.methods.findMissingDocuments = async function (this: IVolunteer, fetchedDocuments) {
  // Get the volunteers document ids as strings
  const volunteerDocumentIds = this.documents.map((document) => {
    return document.documentId.toString()
  })
  // Filter out the documents that are in the volunteer's documents array already
  const missingDocuments = fetchedDocuments.filter(document => !volunteerDocumentIds.includes(document._id.toString()))
  return missingDocuments
}

volunteerSchema.methods.findNotProvidedDocuments = async function (this: IVolunteer) {
  // Filter out the documents that are provided
  const outstandingDocuments = this.documents.filter(document => document.isProvided === false)
  // If there are any outstanding documents, add the volunteer to the array
  return outstandingDocuments
}

volunteerSchema.statics.updateOverdueTraining = async function (training: TrainingDocument[]) {
  let volunteers = await this.find({}).select('_id name training').exec()
  return await Promise.all(volunteers.map(async (volunteer) => {
    const updatedTraining = await volunteer.updateOverdueTraining(training)
    volunteer.training = updatedTraining
    const updatedVolunteer = await volunteer.save()
    return updatedVolunteer
  }))
}

// Only updates the training in the volunteer's training array - not missing training
volunteerSchema.methods.updateOverdueTraining = async function (this: IVolunteer, training) {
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
              ...volunteerTraining,
              needsRetraining: true
            })
          } else {
            // If the training is valid, it is added with the needsRetraining property set to false
            overdueTraining.push({
              ...volunteerTraining,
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

volunteerSchema.methods.findMissingTraining = async function (this: IVolunteer, training) {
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

volunteerSchema.methods.findOverdueTraining = async function (this: IVolunteer, training, daysThreshold) {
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
            ...volunteerTraining,
            dateDue: dateDue.toDate()
          })
        }
      }
    })
  })
  return overdueTraining
}

volunteerSchema.methods.findUpcomingAwards = async function (this: IVolunteer, awards, daysThreshold) {
  const serviceTimeInMonths = calculateServiceTimeInMonths(this.startDate, this.breakDuration, daysThreshold)
  let upcomingAwards = [] as IVolunteerAward[]
  awards.forEach(award => {
    if ((award.requiredServiceLength <= serviceTimeInMonths) && !hasAchievedAward(this.awards, award._id)) {
      const achievedDate = calculateAchievedDate(this.startDate, this.breakDuration, award.requiredServiceLength)
      upcomingAwards.push({
        awardId: award._id,
        name: award.name,
        achievedDate: achievedDate.toDate(),
        givenDate: null,
        isGiven: false
      })
    }
  });
  return upcomingAwards
}

volunteerSchema.methods.findAwardsNotGiven = async function (this: IVolunteer, awards) {
  let notGivenAwards = [] as IVolunteerAward[]
  this.awards.forEach(achievedAward => {
    if (!achievedAward.isGiven) {
      const award = getAwardById(awards, achievedAward.awardId)
      if (!award) {
        throw new Error('Award not found')
      }
      const achievedDate = calculateAchievedDate(this.startDate, this.breakDuration, award.requiredServiceLength)
      notGivenAwards.push({
        ...achievedAward,
        achievedDate: achievedDate.toDate()
      })
    }
  })
  return notGivenAwards
}

// Updates the awards that are overdue at the time of the call (called on the model)
// Not currently implemented within schema so need to take the code from the api call and put it here
volunteerSchema.statics.updateUpcomingAwards = async function (awards) {
  let volunteers = await this.find()

  return await Promise.all(volunteers.map(async (volunteer) => {
    let updatedAwards = await volunteer.updateUpcomingAwards(awards)
    if (updatedAwards.length > 0) {
      volunteer.awards = updatedAwards
      return volunteer
    }
  }))
}

// Updates the awards that are overdue at the time of the call (called on a specific volunteer)
// Code from the check awards function needs to go here
//TODO: Any awards which have a given date that is valid should have the isGiven field set to true
volunteerSchema.methods.updateUpcomingAwards = async function (this: IVolunteer, awards) {
  let upcomingAwards = [] as IVolunteerAward[]

  const addAwardsNotGiven = () => {
    this.awards.forEach(achievedAward => {
      if (!achievedAward.isGiven) {
        let correspondingAward = getAwardById(awards, achievedAward.awardId)
        if (!correspondingAward) {
          throw new Error('Award not found')
        }
        const achievedDate = calculateAchievedDate(this.startDate, this.breakDuration, correspondingAward.requiredServiceLength)
        upcomingAwards.push({
          ...achievedAward,
          achievedDate: achievedDate.toDate()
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
            achievedDate: achievedDate.toDate(),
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
      }
      if (hasAchievedAward(this.awards, correspondingAward._id) && achievedAward.isGiven === true) {
        upcomingAwards.push({
          ...achievedAward
        })
      }
    })
  }

  addAwardsNotGiven()
  addUpcomingAwards()
  addPreviousAwards()

  return upcomingAwards
}

//Helper functions for awards

const calculateServiceTimeInMonths = (startDate: Date, breakDuration: number, daysThreshold: number) => {
  let adjustedDate = moment().subtract(breakDuration, 'days')
  adjustedDate = adjustedDate.add(daysThreshold, 'days')
  let temp = adjustedDate.diff(startDate, 'months')
  return temp
}

const calculateAchievedDate = (startDate: Date, breakDuration: number, requiredServiceLength: number) => {
  let start = moment(startDate)
  let addedDays = start.add(breakDuration, 'days')
  let addedLength = addedDays.add(requiredServiceLength, 'months')
  return addedLength
}

const hasAchievedAward = (awards: IVolunteerAward[], idToCheck: mongoose.Types.ObjectId) => {
  return awards.some(achievedAward => String(achievedAward.awardId) === String(idToCheck))
}

const getAwardById = (awards: AwardDocument[], id: mongoose.Types.ObjectId) => {
  return awards.find(award => String(award._id) === String(id))
}

// Helper functions for training

const isTrainingValid = (volunteerTraining: IVolunteerTraining, fetchedTraining: TrainingDocument, daysThreshold: number) => {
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

const trainingMatches = (volunteerTraining: IVolunteerTraining, fetchedTraining: TrainingDocument) => {
  if (volunteerTraining === null || fetchedTraining === null) {
    return false
  }
  return String(volunteerTraining.trainingId) === String(fetchedTraining._id)
}

const isRoleExcluded = (volunteerRoles: IVolunteerRole[], excludedRoles: IExcludedRole[]) => {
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

export const Volunteer = mongoose.model<IVolunteer, VolunteerModel>("Volunteer", volunteerSchema);