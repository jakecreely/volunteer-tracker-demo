import { useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Grid } from "@mui/material";
import { useDeleteVolunteerMutation} from "../../../lib/apiSlice";
import { PersonalInformationSection } from "../forms/PersonalInformationSection";
import { AwardsSection } from "../forms/AwardsSection";
import { RolesSection } from "../forms/RolesSection";
import { DocumentsSection } from "../forms/DocumentsSection";
import { TrainingSection } from "../forms/TrainingSection";
import { ArchivedBanner } from "../forms/ArchivedBanner";
import { ArchiveSection } from "../forms/ArchiveSection";
import { DeleteVolunteerSection } from "../forms/DeleteVolunteerSection";
import { useDeleteFeedbackDisplay } from "../../../hooks/useDeleteFeedbackDisplay";
import { useFormHandling } from "../hooks/useFormHandling";
import { useVolunteerData } from "../hooks/useVolunteerData";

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
        isSubmitted
    }, awardFields, appendAward, rolesFields, appendRole, trainingFields, appendTraining } = useFormHandling();

    useEffect(() => {
        const editModeFromProps = props.isEditing;
        const editModeFromUrl = searchParams.get('editing') === 'true';
        setIsEditing(editModeFromProps || editModeFromUrl);
    }, [props.isEditing, searchParams])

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

    const deleteFeedbackDisplay = useDeleteFeedbackDisplay("Volunteer", isDeleting, deleteSuccess, deleteError, deleteErrorData)

    const handleDelete = () => {
        deleteVolunteer(id)
    }

    const { awards, documents, roles, training, volunteer, isLoading } = useVolunteerData(id, (passedVolunteer || isCreateMode));

    useEffect(() => {
        if (!isLoading && !isCreateMode) {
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
                    const formattedAwards = volunteer[key].map(award => {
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
                    return setValue('awards', formattedAwards)
                }
                if (key === 'training') {
                    const trainingNames = volunteer[key].map(training => training.name)
                    setValue('selectedTraining', trainingNames)
                    // format dates
                    const formattedTraining = volunteer[key].map(training => {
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
                    return setValue('training', formattedTraining)
                }
                if (key === 'documents') {
                    const formattedDocuments = documents.map(document => {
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
                    setValue('selectedDocuments', formattedDocuments)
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
    }, [volunteer, setValue, getValues, initialState, isLoading, documents, isCreateMode])

    useEffect(() => {
        if (isCreateMode && !isLoading) {
            setValue('selectedDocuments', documents.map(document => {
                return {
                    name: document.name,
                    isProvided: false
                }
            }))
            trigger('selectedDocuments')
        }
    }, [documents, isCreateMode, isLoading, setValue, trigger])

    useEffect(() => {
        if (selectedAwards && !isLoading && awardFields) {
            // go through the awards in the form if it does not appear in the list then add it
            selectedAwards.forEach(award => {
                const awardExists = awardFields.some(field => field.name === award)
                if (!awardExists) {
                    // find the award in the list of fetched awards
                    const awardData = awards.find(fetchedAward => fetchedAward.name === award)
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
    }, [appendAward, awardFields, awards, isLoading, selectedAwards])

    useEffect(() => {
        if (selectedTraining && !isLoading && trainingFields) {
            // go through the awards in the form if it does not appear in the list then add it
            selectedTraining.forEach(training => {
                const trainingExists = trainingFields.some(field => field.name === training)
                if (!trainingExists) {
                    // find the award in the list of fetched awards
                    const trainingData = training.find(fetchedTraining => fetchedTraining.name === training)
                    appendTraining({
                        trainingId: trainingData._id,
                        name: trainingData.name,
                        completedOn: null,
                        needsRetraining: false
                    })
                }
            })
        }
    }, [appendTraining, isLoading, selectedTraining, trainingFields])

    useEffect(() => {
        if (selectedRoles && !isLoading && rolesFields) {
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
    }, [appendRole, isLoading, roles, rolesFields, selectedRoles])

    const onSubmit = async (data) => {
        console.log("starting submit")

        const filteredAwards = data.awards.filter(award => selectedAwards.includes(award.name))
        const filteredTraining = data.training.filter(training => selectedTraining.includes(training.name))
        const filteredRoles = data.roles.filter(role => selectedRoles.includes(role.name))

        // docmuents is a bit different, go through selected documents find that same one int he fetched docmunt, then add the id etc
        const filteredDocuments = data.selectedDocuments.map(document => {
            const fetchedDocument = documents.find(fetchedDocument => fetchedDocument.name === document.name)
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
                                        rolesSuccess={!isLoading}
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
                                        fetchedAwardsSuccess={!isLoading}
                                        fetchedAwards={awards}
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
                                        fetchedTrainingSuccess={!isLoading}
                                        fetchedTraining={training}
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
        </>
    )

}