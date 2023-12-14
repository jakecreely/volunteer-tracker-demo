import mongoose, { Schema } from "mongoose";
import { ignoreCaseRegex } from "../utils/utils";
import { DuplicateKeyError } from "../utils/errors/DuplicateKeyError";

export interface IEmail {
  name: string,
  emailAddress: string,
  frequency: number,
  upcomingDays: number,
  lastSent: Date | null,
  subscribed: boolean
}

const emailSchema = new Schema<IEmail>({
  name: {
    type: String,
    required: true
  },
  emailAddress: {
    type: String,
    required: true
  },
  frequency: {
    type: Number,
    required: true,
    default: 7, // Weekly
    min: [1, 'Frequency must be greater than or equal to 1'],
    max: [365, 'Frequency must be less than or equal to 365']
  },
  upcomingDays: {
    type: Number,
    required: true,
    default: 7, // Looking 1 week ahead by default
    min: [1, 'Upcoming days must be greater than or equal to 1'],
    max: [365, 'Upcoming days must be less than or equal to 365']
  },
  lastSent: { // Null when no emails have been sent - send next email immediately
    type: Date,
    default: null
  },
  subscribed: {
    type: Boolean,
    required: true,
    default: true
  }
});

export type EmailDocument = IEmail & mongoose.Document;

emailSchema.index({ name: 1 }, { unique: true });

/**
 * Validates that the person's name is unique before creating a new person to the mailing list.
 */
emailSchema.pre('save', async function (next) {
  const nameRegex = ignoreCaseRegex(this.name);
  const existingPerson = await this.model('Email').findOne({
    _id: { $ne: this._id }, // Exclude the current person
    name: { $regex: nameRegex }
  });
  if (existingPerson) {
    return next(new DuplicateKeyError('An person with the same name already exists.'));
  }
  next();
});

/**
 * Validates that the person's name is unique before updating the person.
 */
emailSchema.pre('findOneAndUpdate', async function (next) {
  const personToUpdate = await this.model.findOne(this.getQuery()) as EmailDocument | null;
  if (!personToUpdate) {
    return next(new mongoose.Error.DocumentNotFoundError('No Person found with that ID'));
  }

  const updateFields = this.getUpdate() as {
    name?: string,
    emailAddress?: string,
    frequency?: number,
    upcomingDays?: number,
    lastSent?: Date | null,
    subscribed?: boolean
  }; // Can be missing fields

  if (updateFields.name && updateFields.name !== personToUpdate.name) {
    const nameRegex = ignoreCaseRegex(updateFields.name);
    const existingPerson = await this.model.findOne({
      _id: { $ne: personToUpdate._id }, // Exclude the current person
      name: { $regex: nameRegex }
    }) as EmailDocument | null;
    if (existingPerson) {
      return next(new DuplicateKeyError('A person with the same name already exists.'));
    }
  }

  // Apply the update to a temporary document to avoid modifying the original document
  const emailWithUpdates = { ...personToUpdate.toObject(), ...this.getUpdate() } as IEmail;

  // Create a new document instance with the updated fields
  const updatedEmailDoc = new this.model(emailWithUpdates) as EmailDocument;

  // Validate the updated document against the schema
  await updatedEmailDoc.validate();

  next();
});


export const Email = mongoose.model<IEmail>("Email", emailSchema);