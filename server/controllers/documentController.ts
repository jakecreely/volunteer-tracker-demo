import mongoose from 'mongoose';
import createHttpError from 'http-errors';
import { HttpStatusCode } from 'axios';
import { volunteerController } from './volunteerController';
import { Document, IDocument } from '../models/Document';
import { IVolunteer } from '../models/Volunteer';

type VolunteerUsageResponse = IDocument & {
    _id: mongoose.Types.ObjectId;
    isVolunteerUsingDocument: boolean;
}

type DocumentControllerType = {
    getVolunteersUsage: (documentId: mongoose.Types.ObjectId) => Promise<VolunteerUsageResponse>;
}

/**
 * Checks if any volunteer is using the given document.
 * @param volunteers - The list of volunteers.
 * @param documentId - The ObjectID of the document.
 * @returns True if any volunteer is using the document, false otherwise.
 */
const isAnyVolunteerUsingDocument = (volunteers: IVolunteer[], documentId: mongoose.Types.ObjectId): boolean => {
    return volunteers.some(volunteer => 
        volunteer.documents.some(volunteerDocument => 
            volunteerDocument.documentId.toString() === documentId.toString()
        )
    );
}

/**
 * Retrieves the usage information of volunteers for a specific document.
 * @param id - The ObjectID of the document.
 * @returns A Promise that resolves to a VolunteerUsageResponse object containing the document information and a flag indicating if any volunteer is using the document.
 */
const getVolunteersUsage = async function (documentId: mongoose.Types.ObjectId): Promise<VolunteerUsageResponse> {
    const volunteers = await volunteerController.findAll()

    const document = await Document.findOne({ _id: documentId }).exec();

    if (!document) {
        throw createHttpError(HttpStatusCode.NotFound, "Document Not Found With Given ID");
    }

    const isVolunteerUsingDocument = isAnyVolunteerUsingDocument(volunteers, document._id);

    return {
        ...document.toObject(),
        isVolunteerUsingDocument
    }
}

export const documentController: DocumentControllerType = {
    getVolunteersUsage
}