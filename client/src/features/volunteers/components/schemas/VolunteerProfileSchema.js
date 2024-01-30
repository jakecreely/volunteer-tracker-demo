import { z } from 'zod';

export const AwardSchema = z.object({
    awardId: z.string().min(1, 'Award id is required'),
    name: z.string().min(1, 'Name is required'),
    achievedDate: z.string().nullable().refine(value => value !== null && value !== '', 'Date Achieved is required'),
    givenDate: z.union([z.string(), z.null()]).optional(),
    isGiven: z.boolean()
}).refine(data => !(data.givenDate && !data.achievedDate), {
    message: 'Achieved date is required when given date is set',
    path: ['achievedDate']
}).refine(data => !(data.achievedDate && data.givenDate && new Date(data.givenDate) < new Date(data.achievedDate)), {
    message: 'Given date must be after achieved date',
    path: ['givenDate']
})

export const TrainingSchema = z.object({
    trainingId: z.string().min(1, 'Training id is required'),
    name: z.string().min(1, 'Name is required'),
    completedOn: z.string().nullable().refine(value => value !== null && value !== '', 'Date Completed is required'),
    needsRetraining: z.boolean()
});

export const SelectedDocumentsSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    isProvided: z.boolean(),
})


export const DocumentSchema = z.object({
    documentId: z.string().min(1, 'Document id is required'),
    name: z.string().min(1, 'Name is required'),
    isProvided: z.boolean(),
})

export const RoleSchema = z.object({
    roleId: z.string().min(1, 'Role id is required'),
    name: z.string().min(1, 'Name is required')
})

export const VolunteerProfileSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    birthday: z.string().min(1, 'Birthday is required'),
    startDate: z.string().min(1, 'Start date is required'),
    breakDuration: z.union([z.string(), z.number()]).refine(value => {
        if (value === '') return false;
        const numberValue = typeof value === 'string' ? Number(value) : value;
        return !isNaN(numberValue) && numberValue >= 0;
    }, {
        message: 'Break duration must be a non-negative number',
    }),
    selectedRoles: z.array(z.string()).min(1, 'At least one role is required'),
    roles: z.array(RoleSchema).optional(),
    selectedAwards: z.array(z.string()).optional(),
    awards: z.array(AwardSchema).optional(),
    selectedTraining: z.array(z.string()).optional(),
    training: z.array(TrainingSchema).optional(),
    selectedDocuments: z.array(SelectedDocumentsSchema).optional(),
    documents: z.array(DocumentSchema).optional(),
    isArchived: z.boolean().optional()
});