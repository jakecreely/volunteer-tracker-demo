import mongoose, { Schema } from "mongoose";
import { Volunteer } from "./Volunteer";
import { DuplicateKeyError } from "../utils/errors/DuplicateKeyError";

export interface IDocument {
  name: string
}

const documentSchema = new Schema<IDocument>({
  name: {
    type: String,
    required: [true, 'Document name is required']
  }
});

export type DocumentDocument = mongoose.Document<unknown, {}, unknown> & {_id: mongoose.Types.ObjectId;}

/**
 * Validates that the document name is unique before creating a new document.
 */
documentSchema.pre('save', async function (next) {
  const existingDocument = await this.model('Document').findOne({ name: { $regex: new RegExp(`^${this.name}$`, 'i') } });
  if (existingDocument) {
    return next(new DuplicateKeyError('A document with the same name already exists.'));
  }
  next();
});

/**
 * Validates that the document name is unique before updating a document.
 */
documentSchema.pre('findOneAndUpdate', async function (next) {
  const documentToUpdate = await this.model.findOne(this.getQuery());
  if (!documentToUpdate) {
    return next(new mongoose.Error.DocumentNotFoundError('No document found with that ID'));
  }

  const updateFields = this.getUpdate() as { name?: string }; // Can be missing fields

  if (updateFields.name !== documentToUpdate.name) {
    const existingDocument = await this.model.findOne({ name: { $regex: new RegExp(`^${updateFields.name}$`, 'i') } }) as DocumentDocument | null;
    if (existingDocument) {
      return next(new DuplicateKeyError('A document with the same name already exists.'));
    }
  }

  // Apply the update to a temporary document to avoid modifying the original document
  const documentWithUpdates = { ...documentToUpdate.toObject(), ...this.getUpdate() } as IDocument;

  // Create a new document instance with the updated fields
  const updatedDocumentDoc = new this.model(documentWithUpdates);

  // Validate the updated document against the schema
  await updatedDocumentDoc.validate();

  // If the name field has been modified, update all the awards in the Volunteer schema
  if (updateFields.name) {
    const documentId = this.getQuery()["_id"];
    // Update the name field of all the awards in the Volunteer schema
    await Volunteer.updateMany(
      { 'documents.documentId': documentId },
      { $set: { 'documents.$.name': documentWithUpdates.name } }
    );
  }
  next();
});

export const Document = mongoose.model<IDocument>("Document", documentSchema);