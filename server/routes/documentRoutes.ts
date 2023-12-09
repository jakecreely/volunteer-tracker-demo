import mongoose, { mongo } from 'mongoose';
import { Router, Request, Response } from 'express';
import { Document, IDocument } from '../models/Document';
import { HttpStatusCode } from 'axios';
import { requiredScopes } from 'express-oauth2-jwt-bearer';
import { documentController } from '../controllers/documentController';
import { DuplicateKeyError } from '../utils/errors/DuplicateKeyError';
import { HttpError } from 'http-errors';

const router = Router();

router.get('/', requiredScopes('read:documents'), async (req: Request, res: Response) => {
    try {
        const documents = await Document.find({}).sort({ name: 1 })
        res.status(HttpStatusCode.Ok).send(documents)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.post('/', requiredScopes('write:documents'), async (req: Request<{}, {}, IDocument>, res: Response) => {
    try {
        const { name } = req.body
        const tempDocument = new Document({ name })
        const savedDocument = await tempDocument.save()
        res.status(HttpStatusCode.Created).send(savedDocument)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else if (err instanceof mongoose.Error.ValidationError) {
            res.status(HttpStatusCode.BadRequest).send(err.message)
        } else if (err instanceof DuplicateKeyError) {
            res.status(HttpStatusCode.Conflict).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.get('/:id', requiredScopes('read:documents'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const document = await Document.findOne({ _id: req.params.id })
        if (!document) {
            return res.status(HttpStatusCode.NotFound).send('No Document found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(document)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.put('/:id', requiredScopes('write:documents'), async (req: Request<{ id: string }, {}, IDocument>, res: Response) => {
    try {
        await Document.findOneAndUpdate({ _id: req.params.id }, req.body)
        const updatedDocument = await Document.findOne({ _id: req.params.id })
        res.status(HttpStatusCode.Ok).send(updatedDocument)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else if (err instanceof mongoose.Error.ValidationError) { // Not being reached - findOneAndUpdate doesn't trigger validation
            res.status(HttpStatusCode.BadRequest).send(err.message)
        } else if (err instanceof mongoose.Error.DocumentNotFoundError) {
            res.status(HttpStatusCode.NotFound).send(err.message)
        } else if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else if (err instanceof DuplicateKeyError) {
            res.status(HttpStatusCode.Conflict).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.delete('/:id', requiredScopes('delete:documents'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const deletedDocument = await Document.findOneAndDelete({ _id: req.params.id })
        if (!deletedDocument) {
            return res.status(HttpStatusCode.NotFound).send('No Document found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(deletedDocument)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.get('/:id/volunteer-usage', requiredScopes('read:documents'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = new mongoose.Types.ObjectId(req.params.id)
        const documentWithUsage = await documentController.getVolunteersUsage(id)
        res.status(HttpStatusCode.Ok).send(documentWithUsage)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

export default router;
