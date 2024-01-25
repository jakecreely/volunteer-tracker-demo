import { useParams, useSearchParams } from "react-router-dom";
import { useDeleteVolunteerMutation, useGetAwardsQuery, useGetDocumentsQuery, useGetRolesQuery, useGetTrainingQuery, useGetVolunteerByIdQuery, useUpdateVolunteerMutation } from "../../../lib/apiSlice";
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from 'react-hook-form'
import { Box, Button, Card, CardContent, Grid } from "@mui/material";
import { PersonalInformationSection } from "../forms/PersonalInformationSection";
import { AwardsSection } from "../forms/AwardsSection";
import { RolesSection } from "../forms/RolesSection";
import { DocumentsSection } from "../forms/DocumentsSection";
import { TrainingSection } from "../forms/TrainingSection";
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArchivedBanner } from "../forms/ArchivedBanner";
import { ArchiveSection } from "../forms/ArchiveSection";
import { DeleteVolunteerSection } from "../forms/DeleteVolunteerSection";
import { useDeleteFeedbackDisplay } from "../../../hooks/useDeleteFeedbackDisplay";
import { useUpdateFeedbackDisplay } from "../../../hooks/useUpdateFeedbackDisplay";

const AwardSchema = z.object({
    awardId: z.string().min(1, 'Award id is required'),
    name: z.string().min(1, 'Name is required'),
    achievedDate: z.string().nullable().refine(value => value !== null && value !== '', 'Achieved date is required'),
    givenDate: z.union([z.string(), z.null()]).optional(),
    isGiven: z.boolean()
}).refine(data => !(data.givenDate && !data.achievedDate), {
    message: 'Achieved date is required when given date is set',
    path: ['achievedDate']
}).refine(data => !(data.achievedDate && data.givenDate && new Date(data.givenDate) < new Date(data.achievedDate)), {
    message: 'Given date must be after achieved date',
    path: ['givenDate']
})

const TrainingSchema = z.object({
    trainingId: z.string().min(1, 'Training id is required'),
    name: z.string().min(1, 'Name is required'),
    completedOn: z.string().min(1, 'Completed on date is required'),
    needsRetraining: z.boolean()
});

const SelectedDocumentsSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    isProvided: z.boolean(),
})


const DocumentSchema = z.object({
    documentId: z.string().min(1, 'Document id is required'),
    name: z.string().min(1, 'Name is required'),
    isProvided: z.boolean(),
})

const RoleSchema = z.object({
    roleId: z.string().min(1, 'Role id is required'),
    name: z.string().min(1, 'Name is required')
})

const schema = z.object({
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

export function VolunteerProfile(props) {
    // Can either be passed a volunteer or an id
    const { passedVolunteer, isCreateMode } = props;
    const { id } = useParams()
    const [searchParams, setSearchParams] = useSearchParams();
    const [isEditing, setIsEditing] = useState(false)
    const [initialState, setInitialState] = useState(null)
    const { control, handleSubmit, setValue, reset, watch, getValues, trigger, formState: {
        isDirty,
        isSubmitting,
        isSubmitted,
        isValid,
        errors
    } } = useForm({
        defaultValues: {
            name: '', // Set the initial value to an empty string
            birthday: '', // Set the initial value to an empty string
            startDate: '', // Set the initial value to an empty string
            breakDuration: '', // Set the initial value to an empty string
            selectedAwards: [], // Set the initial value to an empty string
            awards: [], // Set the initial value to an empty string
            selectedTraining: [], // Set the initial value to an empty string
            training: [], // Set the initial value to an empty string
            selectedDocuments: [], // Set the initial value to an empty string
            documents: [], // Set the initial value to an empty string
            selectedRoles: [], // Set the initial value to an empty string
            roles: [], // Set the initial value to an empty string
            isArchived: false // Set the initial value to an empty string
        },
        resolver: zodResolver(schema)
    })

    useEffect(() => {
        const editModeFromProps = props.isEditing;
        const editModeFromUrl = searchParams.get('editing') === 'true';
        setIsEditing(editModeFromProps || editModeFromUrl);
    }, [props.isEditing, searchParams])

    const { fields: awardFields, append: appendAward, remove: removeAward } = useFieldArray({
        control,
        name: 'awards'
    })

    const { fields: trainingFields, append: appendTraining, remove: removeTraining } = useFieldArray({
        control,
        name: 'training'
    })

    const { fields: rolesFields, append: appendRole, remove: removeRole } = useFieldArray({
        control,
        name: 'roles'
    })

    const selectedAwards = watch('selectedAwards')
    const selectedRoles = watch('selectedRoles')
    const selectedTraining = watch('selectedTraining')
    const isArchived = watch('isArchived')

    const [
        deleteVolunteer,
        {
            isLoading: isDeleting,
            isSuccess: deleteSuccess,
            isError: deleteError,
            error: deleteErrorData
        }
    ] = useDeleteVolunteerMutation()

    const [
        updateVolunteer,
        {
            isLoading: isUpdating,
            isSuccess: updateSuccess,
            isError: updateError,
            error: updateErrorData
        }
    ] = useUpdateVolunteerMutation()

    const deleteFeedbackDisplay = useDeleteFeedbackDisplay("Volunteer", isDeleting, deleteSuccess, deleteError, deleteErrorData)

    const updateFeedbackDisplay = useUpdateFeedbackDisplay("Volunteer", isUpdating, updateSuccess, updateError, updateErrorData)

    const handleDelete = () => {
        deleteVolunteer(id)
    }

    const {
        data: volunteer,
        isLoading: fetchingVolunteer,
        isSuccess: fetchingVolunteerSuccess,
        isError: fetchingVolunteerFailed,
        error: volunteerErrorData
    } = useGetVolunteerByIdQuery(id, {
        skip: passedVolunteer || isCreateMode
    })

    const {
        data: roles,
        isLoading: fetchingRoles,
        isSuccess: rolesSuccess,
        isError: rolesFailed,
        error: rolesErrorData
    } = useGetRolesQuery()

    const {
        data: fetchedAwards,
        isLoading: fetchingAwards,
        isSuccess: fetchedAwardsSuccess,
        isError: fetchedAwardsFailed,
        error: fetchedAwardsErrorData
    } = useGetAwardsQuery()

    const {
        data: fetchedTraining,
        isLoading: fetchingTraining,
        isSuccess: fetchedTrainingSuccess,
        isError: fetchedTrainingFailed,
        error: fetchedTrainingErrorData
    } = useGetTrainingQuery()

    const {
        data: fetchedDocuments,
        isLoading: fetchingDocuments,
        isSuccess: fetchedDocumentsSuccess,
        isError: fetchedDocumentsFailed,
        error: fetchedDocumentsErrorData
    } = useGetDocumentsQuery()

    useEffect(() => {
        if (fetchingVolunteerSuccess && fetchedDocumentsSuccess) {
            Object.keys(volunteer).forEach(key => {
                if (key === '_id') return
                if (key === 'roles') {
                    const roleNames = volunteer[key].map(role => role.name)
                    setValue('selectedRoles', roleNames)
                }
                if (key === 'awards') {
                    const awardNames = volunteer[key].map(award => award.name)
                    setValue('selectedAwards', awardNames)
                    // format dates
                    const awards = volunteer[key].map(award => {
                        let formattedAchievedDate = null
                        let formattedGivenDate = null
                        if (award.achievedDate) {
                            const achievedDate = new Date(award.achievedDate)
                            formattedAchievedDate = achievedDate.toISOString().split('T')[0]
                        }
                        if (award.givenDate) {
                            const givenDate = new Date(award.givenDate)
                            formattedGivenDate = givenDate.toISOString().split('T')[0]
                        }
                        return {
                            ...award,
                            achievedDate: formattedAchievedDate,
                            givenDate: formattedGivenDate
                        }
                    })
                    return setValue('awards', awards)
                }
                if (key === 'training') {
                    const trainingNames = volunteer[key].map(training => training.name)
                    setValue('selectedTraining', trainingNames)
                    // format dates
                    const training = volunteer[key].map(training => {
                        if (training.completedOn) {
                            const completedOn = new Date(training.completedOn)
                            const formattedCompletedOn = completedOn.toISOString().split('T')[0]
                            return {
                                ...training,
                                completedOn: formattedCompletedOn
                            }
                        } else {
                            return training
                        }
                    })
                    return setValue('training', training)
                }
                if (key === 'documents') {
                    const documents = fetchedDocuments.map(document => {
                        const matchingDocument = volunteer[key].find(volunteerDocument => volunteerDocument.documentId === document._id)
                        if (matchingDocument) {
                            return {
                                name: document.name,
                                isProvided: matchingDocument.isProvided
                            }
                        } else {
                            return {
                                name: document.name,
                                isProvided: false
                            }
                        }
                    })
                    setValue('selectedDocuments', documents)
                }
                if (key === 'birthday') {
                    // format date - remove time
                    const date = new Date(volunteer[key])
                    const formattedDate = date.toISOString().split('T')[0]
                    return setValue('birthday', formattedDate)
                }
                if (key === 'startDate') {
                    // format date - remove time
                    const date = new Date(volunteer[key])
                    const formattedDate = date.toISOString().split('T')[0]
                    return setValue('startDate', formattedDate)
                }
                setValue(key, volunteer[key])
            })

            if (!initialState) {
                setInitialState(getValues())
            }
        }
    }, [fetchingVolunteerSuccess, volunteer, setValue, getValues, fetchedDocumentsSuccess, fetchedDocuments, initialState])

    useEffect(() => {
        if (isCreateMode && fetchedDocumentsSuccess) {
            setValue('selectedDocuments', fetchedDocuments.map(document => {
                return {
                    name: document.name,
                    isProvided: false
                }
            }))
            trigger('selectedDocuments')
        }
    }, [fetchedDocuments, fetchedDocumentsSuccess, isCreateMode, setValue, trigger])

    useEffect(() => {
        if (selectedAwards && fetchedAwardsSuccess && awardFields) {
            // go through the awards in the form if it does not appear in the list then add it
            selectedAwards.forEach(award => {
                const awardExists = awardFields.some(field => field.name === award)
                if (!awardExists) {
                    // find the award in the list of fetched awards
                    const awardData = fetchedAwards.find(fetchedAward => fetchedAward.name === award)
                    appendAward({
                        awardId: awardData._id,
                        name: awardData.name,
                        achievedDate: null,
                        givenDate: null,
                        isGiven: false
                    })
                }
            })
        }
    }, [appendAward, awardFields, fetchedAwards, fetchedAwardsSuccess, selectedAwards])

    useEffect(() => {
        if (selectedTraining && fetchedTrainingSuccess && trainingFields) {
            // go through the awards in the form if it does not appear in the list then add it
            selectedTraining.forEach(training => {
                const trainingExists = trainingFields.some(field => field.name === training)
                if (!trainingExists) {
                    // find the award in the list of fetched awards
                    const trainingData = fetchedTraining.find(fetchedTraining => fetchedTraining.name === training)
                    appendTraining({
                        trainingId: trainingData._id,
                        name: trainingData.name,
                        completedOn: null,
                        needsRetraining: false
                    })
                }
            })
        }
    }, [appendTraining, fetchedTraining, fetchedTrainingSuccess, selectedTraining, trainingFields])

    useEffect(() => {
        if (selectedRoles && rolesSuccess && rolesFields) {
            // go through the awards in the form if it does not appear in the list then add it
            selectedRoles.forEach(role => {
                const roleExists = rolesFields.some(field => field.name === role)
                if (!roleExists) {
                    // find the award in the list of fetched awards
                    const roleData = roles.find(fetchedRole => fetchedRole.name === role)
                    appendRole({
                        roleId: roleData._id,
                        name: roleData.name
                    })
                }
            })
        }
    }, [appendRole, roles, rolesFields, rolesSuccess, selectedRoles])

    const onSubmit = async (data) => {
        console.log("starting submit")

        const filteredAwards = data.awards.filter(award => selectedAwards.includes(award.name))
        const filteredTraining = data.training.filter(training => selectedTraining.includes(training.name))
        const filteredRoles = data.roles.filter(role => selectedRoles.includes(role.name))

        // docmuents is a bit different, go through selected documents find that same one int he fetched docmunt, then add the id etc
        const filteredDocuments = data.selectedDocuments.map(document => {
            const fetchedDocument = fetchedDocuments.find(fetchedDocument => fetchedDocument.name === document.name)
            return {
                documentId: fetchedDocument._id,
                name: fetchedDocument.name,
                isProvided: document.isProvided
            }
        })

        const volunteerToSubmit = {
            _id: id,
            name: data.name,
            birthday: data.birthday,
            startDate: data.startDate,
            breakDuration: data.breakDuration,
            awards: filteredAwards,
            training: filteredTraining,
            roles: filteredRoles,
            documents: filteredDocuments,
            isArchived: data.isArchived
        }

        if (props.onSubmit) {
            try {
                console.log('calling props.onSubmit')
                props.onSubmit(volunteerToSubmit)
                reset(data) // if successful, reset the form with the new values
                setInitialState(data) // 
            } catch (e) {
                console.log(e)
            }
        }
    }

    // const onSubmit = async (data) => {

    //     console.log("Submitting", volunteerToSubmit)
    //     try {
    //         const updatedVolunteer = await updateVolunteer(volunteerToSubmit)
    //         reset(data) // if successful, reset the form with the new values
    //         setInitialState(data) // 
    //         setSearchParams({ editing: false })
    //     } catch (e) {
    //         console.log(e)
    //     }

    //     // TODO: Add error checking
    //     // TODO: Filter out those not selected
    //     // TODO: Handle documents
    // }

    const handleCancel = () => {
        console.log("Cancelling", initialState)
        reset(initialState)
        setSearchParams({ editing: false })
    }

    const onError = (errors, e) => {
        console.log(errors)
        if (props.onError) {
            props.onError(errors, e)
            console.log('calling props.onError')
        }
    }

    return (
        <>
            <Box maxWidth="md" sx={{ m: 2, p: 3, margin: "auto" }}>
                <Card>
                    <CardContent>
                        {/* TODO: Check these props exist */}
                        <form onSubmit={handleSubmit(onSubmit, onError)}> {/* onSubmit={passedVolunteer ? (e) => handleExternalSubmit(e) : (e) => handleSubmit(e)} */}
                            <Grid container spacing={2}>

                                {/* Might need some more work - want to only show once value is confirmed (e.g. submitted) */}
                                {isArchived && <Grid item xs={12}>
                                    <ArchivedBanner />
                                </Grid>}

                                <Grid item xs={12}>
                                    <PersonalInformationSection
                                        control={control}
                                        isEditing={isEditing}
                                        isArchived={isArchived}
                                        isCreateMode={isCreateMode}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <RolesSection
                                        control={control}
                                        isEditing={isEditing}
                                        isArchived={isArchived}
                                        isCreateMode={isCreateMode}
                                        rolesSuccess={rolesSuccess}
                                        roles={roles}
                                    />
                                </Grid>

                                <Grid item margin="auto">
                                    <DocumentsSection
                                        selectedDocuments={getValues('selectedDocuments')}
                                        control={control}
                                        isEditing={isEditing}
                                        isArchived={isArchived}
                                        isCreateMode={isCreateMode}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <AwardsSection
                                        fetchedAwardsSuccess={fetchedAwardsSuccess}
                                        fetchedAwards={fetchedAwards}
                                        awardFields={awardFields}
                                        selectedAwards={selectedAwards}
                                        control={control}
                                        isEditing={isEditing}
                                        isArchived={isArchived}
                                        isCreateMode={isCreateMode}
                                    />
                                </Grid>

                                <Grid item xs={12} sx={{ marginTop: 1 }}>
                                    <TrainingSection
                                        fetchedTrainingSuccess={fetchedTrainingSuccess}
                                        fetchedTraining={fetchedTraining}
                                        trainingFields={trainingFields}
                                        selectedTraining={selectedTraining}
                                        control={control}
                                        isEditing={isEditing}
                                        isArchived={isArchived}
                                        isCreateMode={isCreateMode}
                                    />
                                </Grid>

                                <Grid item>
                                    <ArchiveSection
                                        control={control}
                                        isEditing={isEditing}
                                        isCreateMode={isCreateMode}
                                        setValue={setValue}
                                    />
                                </Grid>

                                <Grid item>
                                    {(isEditing || isCreateMode) && <Button variant="outlined" type='submit' disabled={!isDirty || isSubmitting}>
                                        { isCreateMode ? 'Create' : 'Save' }
                                    </Button>}
                                    <DeleteVolunteerSection
                                        isEditing={isEditing}
                                        isArchived={isArchived}
                                        handleDelete={handleDelete}
                                    />
                                </Grid>
                            </Grid>
                        </form>
                        <Grid container sx={{ marginTop: 1 }}>
                            <Grid item>
                                {(isEditing || isCreateMode) && <Button variant="outlined" type='button' onClick={handleCancel} disabled={!isDirty}>Discard Changes</Button>}
                            </Grid>
                            <Grid item>
                                {(!isEditing && !isCreateMode) && <Button variant="outlined" type='button' disabled={(isDirty && !isSubmitted) || isSubmitting} onClick={() => setSearchParams({ editing: true })}>{'Edit'}</Button>}
                            </Grid>
                            <Grid item>
                                {(isEditing && !isCreateMode) && !isDirty && <Button variant="outlined" type='button' disabled={isSubmitting} onClick={() => setSearchParams({ editing: false })}>{'Cancel'}</Button>}
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Box>
            {deleteFeedbackDisplay}
            {updateFeedbackDisplay}
        </>
    )

}