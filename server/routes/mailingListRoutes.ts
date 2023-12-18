import mongoose from 'mongoose';
import { Router, Request, Response } from 'express';
import { HttpStatusCode } from 'axios';
import { requiredScopes } from 'express-oauth2-jwt-bearer';
import { Email, IEmail } from '../models/Email';
import { mailingListController } from '../controllers/mailingListController';
import { DuplicateKeyError } from '../utils/errors/DuplicateKeyError';
import { HttpError } from 'http-errors';

const router = Router();

router.get('/', requiredScopes('read:mailing-list'), async (req: Request, res: Response) => {
    try {
        const mailingList = await mailingListController.findAll()
        res.status(HttpStatusCode.Ok).send(mailingList)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.post('/', requiredScopes('write:mailing-list'), async (req: Request<{}, {}, IEmail>, res: Response) => {
    try {
        const { name, emailAddress, frequency, upcomingDays, lastSent, subscribed } = req.body
        const tempEmail = new Email({ name, emailAddress, frequency, upcomingDays, lastSent, subscribed })
        const savedEmail = await tempEmail.save()
        res.status(HttpStatusCode.Created).send(savedEmail)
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

router.get('/:id', requiredScopes('read:mailing-list'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const fetchedEmail = await Email.findOne({ _id: req.params.id })
        if (!fetchedEmail) {
            return res.status(HttpStatusCode.NotFound).send('No Person in Mailing List with that ID')
        }
        res.status(HttpStatusCode.Ok).send(fetchedEmail)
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

router.put('/:id', requiredScopes('write:mailing-list'), async (req: Request<{ id: string }, {}, IEmail>, res: Response) => {
    try {
        await Email.findOneAndUpdate({ _id: req.params.id }, req.body)
        const updatedEmail = await Email.findOne({ _id: req.params.id })
        res.status(HttpStatusCode.Ok).send(updatedEmail)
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

router.delete('/:id', requiredScopes('delete:mailing-list'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const deletedEmail = await Email.findOneAndDelete({ _id: req.params.id })
        if (!deletedEmail) {
            return res.status(HttpStatusCode.NotFound).send('No Person on Mailing List found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(deletedEmail)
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

export default router;