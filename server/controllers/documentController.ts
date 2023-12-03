import createHttpError from 'http-errors';
import { volunteerController } from './volunteerController';
import { Document, IDocument } from '../models/Document';

type VolunteerUsageResponse = IDocument & {
    _id: string;
    isVolunteerUsingDocument: boolean;
}

type DocumentControllerType = {
    getVolunteersUsage: (id: string) => Promise<VolunteerUsageResponse>;
}

const getVolunteersUsage = async function (id: string): Promise<VolunteerUsageResponse> {
    const fetchedVolunteers = await volunteerController.findAll()

    const fetchedDocument = await Document.findOne({ _id: id }).exec();

    if (!fetchedDocument) {
        throw createHttpError(404, "Document Not Found With Given ID");
    }

    let volunteersUsingDocument = false;
    fetchedVolunteers.forEach(volunteer => {
        volunteer.documents.forEach(volunteerDocument => {
            if (volunteerDocument.documentId.toString() === fetchedDocument._id.toString()) {
                volunteersUsingDocument = true;
            }
        })
    })

    return {
        ...fetchedDocument.toObject(),
        isVolunteerUsingDocument: volunteersUsingDocument
    }
}

export const documentController: DocumentControllerType = {
    getVolunteersUsage
}