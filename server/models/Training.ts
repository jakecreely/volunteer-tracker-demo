import mongoose, { Schema } from "mongoose";
import { Volunteer } from "./Volunteer";
import { DuplicateKeyError } from "../utils/errors/DuplicateKeyError";
import { ignoreCaseRegex } from "../utils/utils";
import { RoleDocument } from "./Role";

export interface IExcludedRole {
  roleId: mongoose.Types.ObjectId,
  name: string
}

export interface ITraining {
  name: string,
  renewalFrequency: number,
  excludedRoles: IExcludedRole[]
}

const excludedRoleSchema = new Schema<IExcludedRole>({
  roleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role'
  },
  name: {
    type: String,
    required: true
  }
});

const trainingSchema = new Schema<ITraining>({
  name: {
    type: String,
    required: [true, 'Training name is required']
  },
  renewalFrequency: {
    type: Number,
    min: [0, 'Training renewal frequency (years) must be a positive integer'],
    required: [true, 'Training renewal frequency is required']
  },
  excludedRoles: {
    type: [excludedRoleSchema],
    default: []
  },
});

export type TrainingDocument = ITraining & mongoose.Document;

/**
 * Validates that the training name is unique before creating a new training.
 */
trainingSchema.pre('save', async function (next) {
  const nameRegex = ignoreCaseRegex(this.name);
  const existingTraining = await this.model('Training').findOne({ 
    _id: { $ne: this._id }, // Exclude the current training
    name: { $regex: nameRegex } 
  });
  if (existingTraining) {
    return next(new DuplicateKeyError('Training with the same name already exists.'));
  }
  next();
});

/**
 * Validates that the training name is unique before updating a training.
 * Updates the name field of all the awards in the Volunteer schema if the training name field has been modified.
 */
trainingSchema.pre('findOneAndUpdate', async function (next) {
  const trainingToUpdate = await this.model.findOne(this.getQuery()) as TrainingDocument | null;
  if (!trainingToUpdate) {
    return next(new mongoose.Error.DocumentNotFoundError('No document found with that ID'));
  }

  const updateFields = this.getUpdate() as { name?: string, renewalFreqnecy?: string, excludedRoles?: IExcludedRole[] }; // Can be missing fields

  if (updateFields.name && updateFields.name !== updateFields.name) {
    const nameRegex = ignoreCaseRegex(updateFields.name);
    const existingTraining = await this.model.findOne({
      _id: { $ne: trainingToUpdate._id }, // Exclude the current training
      name: { $regex: nameRegex } 
    }) as TrainingDocument;
    if (existingTraining) {
      return next(new DuplicateKeyError('Training with the same name already exists.'));
    }
  }

  // Apply the update to a temporary document to avoid modifying the original document
  const trainingWithUpdates = { ...trainingToUpdate.toObject(), ...this.getUpdate()  } as ITraining;

  // Create a new document instance with the updated fields
  const updatedRoleDoc = new this.model(trainingWithUpdates) as TrainingDocument;

  // Validate the updated document against the schema
  await updatedRoleDoc.validate();

  // If the name field has been modified, update all the awards in the Volunteer schema
  if (updateFields.name) {
    const trainingId = this.getQuery()["_id"];
    await Volunteer.updateMany(
      { 'training.trainingId': trainingId },
      { $set: { 'training.$.name': trainingWithUpdates.name } }
    );
  }

  if (updateFields.excludedRoles) {
    // Check that the roleIds are valid
    const roleIds = updateFields.excludedRoles.map(role => role.roleId);
    const roles = await mongoose.model('Role').find({ _id: { $in: roleIds } }) as RoleDocument[];
    if (roles.length !== roleIds.length) {
      return next(new mongoose.Error('Invalid role ID(s) provided'));
    }
  }

  next();
});

export const Training = mongoose.model("Training", trainingSchema);