import mongoose from 'mongoose';
import { Router, Request } from 'express';
import { Document, DocumentDocument } from '../models/Document';
import { HttpStatusCode } from 'axios';
import { requiredScopes } from 'express-oauth2-jwt-bearer';
import documentController from '../controllers/documentController';
import { DuplicateKeyError } from '../utils/errors/DuplicateKeyError';

const router = Router();

router.get('/', requiredScopes('read:documents'), async (req, res) => {
    try {
        const documents = await Document.find({}).sort({ name: 1 }) as DocumentDocument[]
        res.status(HttpStatusCode.Ok).send(documents)
    } catch (err) {
        res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
    }
})

router.post('/', requiredScopes('write:documents'), async (req, res) => {
    try {
        const tempDocument = new Document({
            name: req.body.name,
        })
        const savedDocument = await tempDocument.save()
        res.status(HttpStatusCode.Created).send(savedDocument)
    } catch (err) {
        if (err instanceof mongoose.Error.ValidationError) {
            res.status(HttpStatusCode.BadRequest).send(err.message)
        } else if (err instanceof DuplicateKeyError) {
            res.status(HttpStatusCode.Conflict).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.get('/:id', requiredScopes('read:documents'), async (req: Request<{id: string}>, res) => {
    try {
        const document = await Document.findOne({ _id: req.params['id'] })
        if (!document) {
            return res.status(HttpStatusCode.NotFound).send('No Document found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(document)
    } catch (err) {
        if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.put('/:id', requiredScopes('write:documents'), async (req: Request<{id: string}>, res) => {
    try {
        await Document.findOneAndUpdate({ _id: req.params['id'] }, req.body)
        const updatedDocument = await Document.findOne({ _id: req.params['id'] })
        res.status(HttpStatusCode.Ok).send(updatedDocument)
    } catch (err) {
        if (err instanceof mongoose.Error.ValidationError) { // Not being reached - findOneAndUpdate doesn't trigger validation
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

router.delete('/:id', requiredScopes('delete:documents'), async (req: Request<{id: string}>, res) => {
    try {
        const deletedDocument = await Document.findOneAndDelete({ _id: req.params['id'] })
        if (!deletedDocument) {
            return res.status(HttpStatusCode.NotFound).send('No Document found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(deletedDocument)
    } catch (err) {
        if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.get('/:id/volunteer-usage', requiredScopes('read:documents'), async (req: Request<{id: string}>, res) => {
    try {
        const documentWithUsage = await documentController.getVolunteersUsage(req.params.id)
        res.status(HttpStatusCode.Ok).send(documentWithUsage)
    } catch (err) {
        res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
    }
})

export default router;
