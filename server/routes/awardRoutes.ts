import mongoose from 'mongoose';
import { Award, IAward } from '../models/Award';
import { HttpStatusCode } from 'axios';
import { requiredScopes } from 'express-oauth2-jwt-bearer';
import { awardController } from '../controllers/awardController';
import { DuplicateKeyError } from '../utils/errors/DuplicateKeyError';
import { Request, Router, Response } from 'express';
import { HttpError } from 'http-errors';

const router = Router();

router.get('/', requiredScopes('read:awards'), async (req: Request, res: Response) => {
    try {
        const awards = await Award.find({}).sort({ requiredServiceLength: 1 })
        res.status(HttpStatusCode.Ok).send(awards)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.post('/', requiredScopes('write:awards'), async (req: Request<{}, {}, IAward>, res: Response) => {
    try {
        const { name, requiredServiceLength } = req.body
        const tempAward = new Award({ name, requiredServiceLength })
        const savedAward = await tempAward.save()
        res.status(HttpStatusCode.Created).send(savedAward)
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

router.get('/:id', requiredScopes('read:awards'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const award = await Award.findOne({ _id: req.params.id })
        if (!award) {
            return res.status(HttpStatusCode.NotFound).send('No Award found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(award)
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

router.put('/:id', requiredScopes('write:awards'), async (req: Request<{ id: string }, {}, IAward>, res: Response) => {
    try {
        await Award.findOneAndUpdate({ _id: req.params.id }, req.body)
        const updatedAward = await Award.findOne({ _id: req.params.id })
        res.status(HttpStatusCode.Ok).send(updatedAward)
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

router.delete('/:id', requiredScopes('delete:awards'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const deletedAward = await Award.findOneAndDelete({ _id: req.params.id })
        if (!deletedAward) {
            return res.status(HttpStatusCode.NotFound).send('No Award found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(deletedAward)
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

router.get('/auto-fill/:startDate&:breakDuration', requiredScopes('generate:award-autofill'), async (req: Request<{ startDate: string; breakDuration: string }>, res: Response) => {
    try {
        const startDate = new Date(req.params.startDate)
        const breakDuration = parseInt(req.params.breakDuration)
        const filledAwards = await Award.autoFill(startDate, breakDuration)
        res.status(HttpStatusCode.Ok).send(filledAwards)
    }
    catch (err) {
        res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
    }
})

router.get('/:id/volunteer-usage', requiredScopes('read:awards'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        // convert req.params.id to mongoose.Types.ObjectId
        const id = new mongoose.Types.ObjectId(req.params.id)
        const awardsWithUsage = await awardController.getVolunteersUsage(id)
        res.status(HttpStatusCode.Ok).send(awardsWithUsage)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

export default router