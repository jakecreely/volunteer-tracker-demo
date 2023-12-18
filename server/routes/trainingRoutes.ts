import mongoose from 'mongoose';
import { Router, Request, Response } from 'express';
import { ITraining, Training } from '../models/Training';
import { HttpStatusCode } from 'axios';
import { requiredScopes } from 'express-oauth2-jwt-bearer';
import { trainingController } from '../controllers/trainingController';
import { DuplicateKeyError } from '../utils/errors/DuplicateKeyError';
import { HttpError } from 'http-errors';

const router = Router();

router.get('/', requiredScopes('read:training'), async (req: Request, res: Response) => {
    try {
        const training = await Training.find({}).sort({ renewalFrequency: 1 })
        res.status(HttpStatusCode.Ok).send(training)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.post('/', requiredScopes('write:training'), async (req: Request<{}, {}, ITraining>, res: Response) => {
    try {
        const { name, renewalFrequency } = req.body
        const excludedArr = (req.body.excludedRoles ? req.body.excludedRoles : [])
        const tempTraining = new Training({
            name: name,
            renewalFrequency: renewalFrequency,
            excludedRoles: excludedArr
        })
        const savedTraining = await tempTraining.save()
        res.status(HttpStatusCode.Created).send(savedTraining)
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

router.get('/:id', requiredScopes('read:training'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const training = await Training.findOne({ _id: req.params.id })
        if (!training) {
            return res.status(HttpStatusCode.NotFound).send('No Training found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(training)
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

router.put('/:id', requiredScopes('write:training'), async (req: Request<{ id: string }, {}, ITraining>, res: Response) => {
    try {
        await Training.findOneAndUpdate({ _id: req.params.id }, req.body)
        const updatedTraining = await Training.findOne({ _id: req.params.id })
        res.status(HttpStatusCode.Ok).send(updatedTraining)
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
            res.status(HttpStatusCode.NotFound).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.delete('/:id', requiredScopes('delete:training'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const deletedTraining = await Training.findOneAndDelete({ _id: req.params.id })
        if (!deletedTraining) {
            return res.status(HttpStatusCode.NotFound).send('No Training found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(deletedTraining)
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

router.get('/:id/volunteer-usage', requiredScopes('read:training'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = new mongoose.Types.ObjectId(req.params.id)
        const trainingsWithUsage = await trainingController.getVolunteersUsage(id)
        res.status(HttpStatusCode.Ok).send(trainingsWithUsage)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

export default router