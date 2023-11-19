import mongoose, { Schema, Model } from "mongoose";
import moment from "moment";
import { IVolunteerAward, Volunteer } from "./Volunteer";
import { DuplicateKeyError } from '../utils/errors/DuplicateKeyError'
import { ignoreCaseRegex } from "../utils/utils";

export interface IAward {
  name: string,
  requiredServiceLength: number,
}

interface AwardModel extends Model<IAward> {
  autoFill(startDate: Date, breakDuration: number): Promise<IVolunteerAward[]>
}

const awardSchema = new Schema<IAward, AwardModel>({
  name: {
    type: String,
    required: [true, 'Award name is required'],
  },
  requiredServiceLength: {
    type: Number,
    required: [true, 'Required service length is required'],
    min: [0, 'Required service length must be greater than or equal to 0']
  }
});

export type AwardDocument = IAward & mongoose.Document;

awardSchema.index({ name: 1 }, { unique: true });

/**
 * Validates that the award name is unique before creating a new award.
 */
awardSchema.pre('save', async function (next) {
  const nameRegex = ignoreCaseRegex(this.name);
  const existingAward = await this.model('Award').findOne({ name: { $regex: nameRegex } });
  if (existingAward) {
    return next(new DuplicateKeyError('An Award with the same name already exists.'));
  }
  next();
});

/**
 * Validates that the award name is unique before updating an award.
 * Updates the name field of all the awards in the Volunteer schema if the award name field has been modified.
 */
awardSchema.pre('findOneAndUpdate', async function (next) {
  const awardToUpdate = await this.model.findOne(this.getQuery()) as AwardDocument | null;
  if (!awardToUpdate) {
    return next(new mongoose.Error.DocumentNotFoundError('No Award found with that ID'));
  }

  const updateFields = this.getUpdate() as { name?: string, requiredServiceLength?: number }; // Can be missing fields

  if (updateFields.name && updateFields.name !== awardToUpdate.name) {
    const nameRegex = ignoreCaseRegex(updateFields.name);
    const existingAward = await this.model.findOne({ name: { $regex: nameRegex } }) as AwardDocument | null;
    if (existingAward) {
      return next(new DuplicateKeyError('A award with the same name already exists.'));
    }
  }

  // Apply the update to a temporary document to avoid modifying the original document
  const awardWithUpdates = { ...awardToUpdate.toObject(), ...this.getUpdate() } as IAward;

  // Create a new document instance with the updated fields
  const updatedAwardDoc = new this.model(awardWithUpdates) as AwardDocument;

  // Validate the updated document against the schema
  await updatedAwardDoc.validate();

  // If the name field has been modified, update all the awards in the Volunteer schema
  if (updateFields.name) {
    const awardId = this.getQuery()["_id"];
    await Volunteer.updateMany(
      { 'awards.awardId': awardId },
      { $set: { 'awards.$.name': awardWithUpdates.name } }
    );
  }
  next();
});

/**
 * Calculate the upcoming awards for a volunteer based on the volunteer's start date and break duration.
 * @returns An array of upcoming awards of type IVolunteerAward
 */
awardSchema.static('autoFill', async function (startDate: Date, breakDuration: number): Promise<IVolunteerAward[]> {
  const fetchedAwards = await this.find({}).sort({ requiredServiceLength: 1 })
  const upcomingAwards = addUpcomingAwards(fetchedAwards, startDate, breakDuration)
  return upcomingAwards
})

const addUpcomingAwards = (fetchedAwards: AwardDocument[], startDate: Date, breakDuration: number): IVolunteerAward[] => {
  const serviceTimeInMonths = calculateServiceTimeInMonths(startDate, breakDuration)
  let upcomingAwards: IVolunteerAward[] = []
  fetchedAwards.forEach((award) => {
    if (award.requiredServiceLength <= serviceTimeInMonths) {
      const achievedDate = calculateAchievedDate(startDate, breakDuration, award.requiredServiceLength)
      upcomingAwards.push({
        awardId: award._id,
        name: award.name,
        achievedDate: achievedDate,
        givenDate: achievedDate,
        isGiven: true
      })
    }
  });
  return upcomingAwards
}

const calculateServiceTimeInMonths = (startDate: Date, breakDuration: number): number => {
  const currentDateMinusBreakDuration = moment().subtract(breakDuration, 'days')
  const serviceTimeInMonths = currentDateMinusBreakDuration.diff(moment(startDate), 'months')
  return serviceTimeInMonths
}

const calculateAchievedDate = (startDate: Date, breakDuration: number, requiredServiceLength: number): Date => {
  const startDateWithBreak = moment(startDate).add(breakDuration, 'days');
  const achievedDate = startDateWithBreak.add(requiredServiceLength, 'months');
  return achievedDate.toDate();
}

export const Award = mongoose.model<IAward, AwardModel>("Award", awardSchema);