import mongoose, { Schema } from "mongoose";
import { Volunteer } from "./Volunteer";
import { Training } from "./Training";
import { DuplicateKeyError } from "../utils/errors/DuplicateKeyError";

export interface IRole {
  name: string
}

const roleSchema = new Schema<IRole>({
  name: {
    type: String,
    required: [true, 'Role name is required']
  }
});

export type RoleDocument = mongoose.Document<unknown, {}, unknown> & { _id: mongoose.Types.ObjectId; }

/**
 * Validates that the role name is unique before creating a new role.
 */
roleSchema.pre('save', async function (next) {
  const existingRole = await this.model('Role').findOne({ name: { $regex: new RegExp(`^${this.name}$`, 'i') } });
  if (existingRole) {
    return next(new DuplicateKeyError('A role with the same name already exists.'));
  }
  next();
});

/**
 * Validates that the role name is unique before updating a role.
 * Updates the name field of all the roles in the Volunteer schema if the name field has been modified.
 */
roleSchema.pre('findOneAndUpdate', async function (next) {
  const roleToUpdate = await this.model.findOne(this.getQuery());
  if (!roleToUpdate) {
    return next(new mongoose.Error.DocumentNotFoundError('No Role found with that ID'));
  }

  const updateFields = this.getUpdate() as { name?: string }; // Can be missing fields

  if (updateFields.name !== roleToUpdate.name) {
    const existingRole = await this.model.findOne({ name: { $regex: new RegExp(`^${updateFields.name}$`, 'i') } }) as RoleDocument | null;
    if (existingRole) {
      return next(new DuplicateKeyError('A Role with the same name already exists.'));
    }
  }

  // Apply the update to a temporary document to avoid modifying the original document
  const roleWithUpdates = { ...roleToUpdate.toObject(), ...this.getUpdate() } as IRole;

  // Create a new document instance with the updated fields
  const updatedRoleDoc = new this.model(roleWithUpdates);

  // Validate the updated document against the schema
  await updatedRoleDoc.validate(); // This will throw an error if the name field is invalid (e.g. empty string)

  // If the name field has been modified, update all the awards in the Volunteer schema
  if (updateFields.name) {
    const roleId = this.getQuery()["_id"];
    // Update the name field of all the awards in the Volunteer schema
    await Volunteer.updateMany(
      { 'roles.roleId': roleId },
      { $set: { 'roles.$.name': roleWithUpdates.name } }
    );

    await Training.updateMany(
      { 'excludedRoles.roleId': roleId },
      {
        $set: { 'excludedRoles.$.name': roleWithUpdates.name }
      })
  }
  next();
});

export const Role = mongoose.model<IRole>("Role", roleSchema);