import mongoose, { Schema, Model } from "mongoose";
import Volunteer from "./Volunteer";
import moment from "moment";

interface IAward {
  name: string,
  requiredServiceLength: number,
}

type VolunteerAward = {
  awardId: string,
  name: string,
  achievedDate: moment.Moment,
  givenDate: moment.Moment,
  isGiven: boolean
}

interface AwardModel extends Model<IAward> {
  autoFill(startDate: Date, breakDuration: number): Promise<VolunteerAward[]>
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

awardSchema.index({ name: 1 }, { unique: true });

awardSchema.pre('save', async function (next) {
  try {
    // ignore case when checking for existing volunteer
    const existingAward = await this.model('Award').findOne({ name: { $regex: new RegExp(`^${this.name}$`, 'i') } });
    if (existingAward) {
      throw new mongoose.Error('A award with the same name already exists.');
    }
    next();
  } catch (error) {
    next(error as mongoose.Error);
  }
});

awardSchema.pre('findOneAndUpdate', async function (next) {
  try {
    const awardToUpdate = await this.model.findOne(this.getQuery());
    if (!awardToUpdate) {
      return next(new mongoose.Error.DocumentNotFoundError('No award document found with that ID'));
    }

    const updateFields = this.getUpdate() as { name?: string, requiredServiceLength?: number }; // Can be missing fields

    if (updateFields.name !== awardToUpdate.name) {
      const existingAward = await this.model.findOne({ name: { $regex: new RegExp(`^${updateFields.name}$`, 'i') } })
      if (existingAward) {
        throw new mongoose.Error('A award with the same name already exists.');
      }
    }

    // Apply the update to a temporary document to avoid modifying the original document
    const updatedFields = { ...awardToUpdate.toObject(), ...this.getUpdate() } as IAward;

    // Create a new document instance with the updated fields
    const updatedDoc = new this.model(updatedFields) as mongoose.Document;

    // Validate the updated document against the schema
    await updatedDoc.validate();

    // If the name field has been modified, update all the awards in the Volunteer schema
    if (updateFields.name) {
      const awardId = this.getQuery()["_id"];
      // Update the name field of all the awards in the Volunteer schema
      await Volunteer.updateMany(
        { 'awards.awardId': awardId },
        { $set: { 'awards.$.name': updatedFields.name } }
      );
    }
  } catch (error) {
    next(error as mongoose.Error);
  }
  next();
});

// Specific to a volunteer, finds the awards that are upcoming within the given number of days
// It also gets any awards that the volunteer has already achieved but not yet been given
awardSchema.static('autoFill', async function (startDate: Date, breakDuration: number) {

  const addUpcomingAwards = (fetchedAwards: any) => {
    const serviceTimeInMonths = calculateServiceTimeInMonths(startDate, breakDuration)
    let upcomingAwards: any = []
    fetchedAwards.forEach((award: any) => {
      if (award.requiredServiceLength <= serviceTimeInMonths) {
        let achievedDate = calculateAchievedDate(startDate, breakDuration, award.requiredServiceLength)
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

  let fetchedAwards = await this.find({}).sort({ requiredServiceLength: 1 })
  let upcomingAwards = addUpcomingAwards(fetchedAwards)

  return upcomingAwards
})

const calculateServiceTimeInMonths = (startDate: any, breakDuration: any) => {
  let adjustedDate = moment().subtract(breakDuration, 'days')
  let temp = adjustedDate.diff(startDate, 'months')
  return temp
}

const calculateAchievedDate = (startDate: any, breakDuration: any, requiredServiceLength: any) => {
  let start = moment(startDate)
  let addedDays = start.add(breakDuration, 'days')
  let addedLength = addedDays.add(requiredServiceLength, 'months')
  return addedLength
}

export const Award = mongoose.model<IAward, AwardModel>("Award", awardSchema);