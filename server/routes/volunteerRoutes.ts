import mongoose from 'mongoose';
import multer from 'multer';
import fs from 'fs';
import { HttpStatusCode } from 'axios';
import { requiredScopes } from 'express-oauth2-jwt-bearer';
import { parse } from 'csv-parse/sync';
import { Request, Router, Response } from 'express';
import { Volunteer } from '../models/Volunteer';
import { Award } from '../models/Award';
import { volunteerController } from '../controllers/volunteerController';
import { HttpError } from 'http-errors';

const router = Router();
const upload = multer({ dest: 'uploads/' })

router.get('/', requiredScopes('read:volunteers'), async (req: Request, res: Response) => {
    try {
        const volunteers = await volunteerController.findAll()
        res.status(HttpStatusCode.Ok).send(volunteers)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.get('/outstanding-documents', requiredScopes('view:outstanding-documents'), async (req: Request, res: Response) => {
    try {
        const volunteersWithDocuments = await volunteerController.findOutstandingDocuments()
        res.status(HttpStatusCode.Ok).send(volunteersWithDocuments)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.post('/import', upload.single('file'), requiredScopes('write:volunteer'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            throw new Error('No file was uploaded')
        }

        // Initialize the parser
        const records: string[][] = parse(fs.readFileSync(req.file.path), {
            skip_empty_lines: true
        });

        // Check header is in the correct format
        const actualHeaders = records[0]
        const expectedHeaders = [
            'Volunteers Name',
            'Start Date',
            'Time Out / Break',
            'Role',
            'Reference check 1',
            'Reference check 2',
            'Photo Consent',
            'Induction',
            'Birthday Updated To Do',
            '6th Month Mug',
            'Days remaining',
            'Award created',
            'Award Given',
            '12th Month T-shirt',
            'Days remaining',
            'Award Created',
            'Award Given',
            '2 year hoodie',
            'Days remaining',
            'Award Created',
            'Award Given',
            '3 year gift bag',
            'Days remaining',
            'Award Created',
            'Award Given',
            '4 year water bottle',
            'Days remaining',
            'Award Created',
            'Award Given',
            '5 year gift tag',
            'Days remaining',
            'Award Created',
            'Award Given',
            '6 year gift tag',
            'Days remaining',
            'Award Created',
            'Award Given',
            'Food Hygiene Lvl 2 date',
            'Food Hygiene Lvl 3',
            'Naloxone Training',
            'Safeguarding Training',
            'First Aid Training',
            'Other training',
            'Supervision 1',
            'Supervision 2',
            'Extra Information'
        ];

        let mismatchedHeaders: string[] = []
        expectedHeaders.forEach(expectedHeader => {
            const found = actualHeaders.some(actualHeader =>
                actualHeader.toLowerCase() === expectedHeader.toLowerCase()
            )
            if (!found) {
                mismatchedHeaders.push(expectedHeader)
            }
        });

        if (mismatchedHeaders.length > 0) {
            throw new Error(`CSV headers do not match the expected format. Mismatched Headers: ${mismatchedHeaders.join(', ')}`);
        }

        // Remove the header row
        records.shift()

        const results = await volunteerController.importVolunteers(records)
        if (results.canImport) {
            res.status(HttpStatusCode.Ok).send(results)
        } else {
            res.status(HttpStatusCode.BadRequest).send("Could not import volunteers")
        }
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

// //
// TODO: Add response to client with all updated volunteers
router.put('/training', requiredScopes('refresh:training'), async (req: Request, res: Response) => {
    try {
        const updatedVolunteers = await volunteerController.updateOverdueTraining()
        res.status(HttpStatusCode.Ok).send(updatedVolunteers)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

//TODO: Add validation for the request body
router.post('/', requiredScopes('write:volunteer'), async (req: Request, res: Response) => {
    try {
        const tempVolunteer = new Volunteer(req.body)
        const savedVolunteer = await tempVolunteer.save()
        res.status(HttpStatusCode.Created).send(savedVolunteer)
    } catch (err) {
        if (err instanceof mongoose.Error.ValidationError) {
            res.status(HttpStatusCode.BadRequest).send(err.message)
        } else if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.get('/birthdays/upcoming/:daysThreshold', requiredScopes('view:upcoming-birthdays'), async (req: Request<{ daysThreshold: string }>, res: Response) => {
    try {
        const daysThreshold = parseInt(req.params.daysThreshold)
        const upcomingBirthdays = await volunteerController.findUpcomingBirthdays(daysThreshold)
        res.status(HttpStatusCode.Ok).send(upcomingBirthdays)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.get('/:id', requiredScopes('read:volunteer'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = req.params.id
        const volunteer = await Volunteer.findOne({ _id: id })
        if (!volunteer) {
            return res.status(HttpStatusCode.NotFound).send("Volunteer could not be found with given ID")
        }
        res.status(HttpStatusCode.Ok).send(volunteer)
    } catch (err) {
        if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})


router.put('/:id', requiredScopes('write:volunteer'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = req.params.id
        const foundVolunteer = await Volunteer.findOne({ _id: id })
        if (!foundVolunteer) {
            return res.status(HttpStatusCode.NotFound).send('Volunteer could not be found with given ID')
        }
        const updatedVolunteer = await Volunteer.findOneAndUpdate({ _id: id }, req.body, { new: true })
        res.status(HttpStatusCode.Ok).send(updatedVolunteer)
    } catch (err) {
        if (err instanceof mongoose.Error.ValidationError) {
            res.status(HttpStatusCode.BadRequest).send(err.errors)
        } else if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.delete('/:id', requiredScopes('delete:volunteer'), async (req: Request<{ id: string }>, res: Response) => {
    try {
        const id = req.params.id
        let volunteer = await Volunteer.findOneAndDelete({ _id: id })
        if (!volunteer) {
            return res.status(HttpStatusCode.NotFound).send('Volunteer could not be found with given ID')
        }
        res.status(HttpStatusCode.Ok).send(volunteer)
    } catch (err) {
        if (err instanceof mongoose.Error.CastError) {
            res.status(HttpStatusCode.BadRequest).send('Provided ID is invalid')
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

// Instead of getting date cutoffs, we can just get the difference between the current date and the date of the training
// if the difference is greater than the length of the training, then the training is expired
router.get('/training/upcoming/:daysThreshold?', requiredScopes('view:upcoming-training'), async (req: Request<{ daysThreshold: string }>, res: Response) => {
    try {
        const daysThreshold = req.params.daysThreshold === undefined ? 0 : parseInt(req.params.daysThreshold)
        const result = await volunteerController.findUpcomingTraining(daysThreshold)
        res.status(HttpStatusCode.Ok).send(result)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

// Add the cutoff dates to the volunteer object
router.get('/awards/upcoming/:daysThreshold?', requiredScopes('view:upcoming-awards'), async (req: Request<{ daysThreshold: string }>, res: Response) => {
    try {
        const daysThreshold = req.params.daysThreshold === undefined ? 0 : parseInt(req.params.daysThreshold)
        const result = await volunteerController.findUpcomingAwards(daysThreshold)
        res.status(HttpStatusCode.Ok).send(result)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

router.put('/awards/update', requiredScopes('refresh:awards'), async (req: Request, res: Response) => {
    try {
        const awards = await Award.find()
        const updatedVolunteers = await Volunteer.updateUpcomingAwards(awards)
        res.status(HttpStatusCode.Ok).send(updatedVolunteers)
    } catch (err) {
        if (err instanceof HttpError) {
            res.status(err.status).send(err.message)
        } else {
            res.status(HttpStatusCode.InternalServerError).send((err as Error).message)
        }
    }
})

// Verify days and id are valid
router.get('/:id/awards/upcoming/:days?', requiredScopes('view:upcoming-awards'), async (req: Request<{ id:string; days: string}>, res: Response) => {
    try {
        const id = new mongoose.Types.ObjectId(req.params.id)
        const days = req.params.days === undefined ? 0 : parseInt(req.params.days)
        const result = await volunteerController.findUpcomingAwardsForVolunteer(id, days)
        res.status(HttpStatusCode.Ok).send(result)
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


router.get('/:id/training/upcoming/:days?', requiredScopes('view:upcoming-training'), async (req: Request<{ id:string; days: string}>, res: Response) => {
    try {
        const id = new mongoose.Types.ObjectId(req.params.id)
        const days = req.params.days === undefined ? 0 : parseInt(req.params.days)
        const result = await volunteerController.findUpcomingTrainingForVolunteer(id, days)
        res.status(HttpStatusCode.Ok).send(result)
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

export default router
