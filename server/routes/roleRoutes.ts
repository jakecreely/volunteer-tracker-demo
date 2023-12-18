import mongoose from 'mongoose';
import { Router, Request, Response } from 'express';
import { IRole, Role } from '../models/Role';
import { HttpStatusCode } from 'axios';
import { requiredScopes } from 'express-oauth2-jwt-bearer';
import { roleController } from '../controllers/roleController';
import { DuplicateKeyError } from '../utils/errors/DuplicateKeyError';
import { HttpError } from 'http-errors';

const router = Router();

router.get('/', requiredScopes('read:roles'), async (req: Request, res: Response) => {
    try {
        const roles = await Role.find({}).sort({ name: 1 })
        res.status(HttpStatusCode.Ok).send(roles)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.post('/', requiredScopes('write:roles'), async (req: Request<{}, {}, IRole>, res: Response) => {
    try {
        const { name } = req.body
        const tempRole = new Role({ name })
        const savedRole = await tempRole.save()
        res.status(HttpStatusCode.Created).send(savedRole)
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

router.get('/:id', requiredScopes('read:roles'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const role = await Role.findOne({ _id: req.params.id })
        if (!role) {
            return res.status(HttpStatusCode.NotFound).send('No Role found with that ID')
        }
        res.status(HttpStatusCode.Ok).send(role)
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

router.put('/:id', requiredScopes('write:roles'), async (req: Request<{ id: string }, {}, IRole>, res: Response) => {
    try {
        await Role.findOneAndUpdate({ _id: req.params.id }, req.body)
        const updatedRole = await Role.findOne({ _id: req.params.id })
        res.status(HttpStatusCode.Ok).send(updatedRole)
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

router.delete('/:id', requiredScopes('delete:roles'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const deletedRole = await Role.findOneAndDelete({ _id: req.params.id })
        if (!deletedRole) {
            return res.status(HttpStatusCode.NotFound).send({ message: 'No Role found with that ID' })
        }
        res.status(HttpStatusCode.Ok).send(deletedRole)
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

router.get('/:id/volunteer-usage', requiredScopes('read:roles'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = new mongoose.Types.ObjectId(req.params.id)
        const rolesWithUsage = await roleController.getVolunteersUsage(id)
        res.status(HttpStatusCode.Ok).send(rolesWithUsage)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

export default router