import { useParams, useSearchParams } from "react-router-dom";
import { useGetAwardsQuery, useGetDocumentsQuery, useGetRolesQuery, useGetTrainingQuery, useGetVolunteerByIdQuery } from "../../../lib/apiSlice";
import { useEffect, useState } from "react";
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { TextInput } from "../forms/TextInput";
import { AwardCard } from "../forms/AwardCard";
import { Box, Button, Card, CardContent, FormControl, InputLabel, Select } from "@mui/material";
import { PersonalInformationSection } from "../forms/PersonalInformationSection";
import { AwardsSection } from "../forms/AwardsSection";
import { RolesSection } from "../forms/RolesSection";
import { MenuItem } from "../../dashboard/components/MenuItem";
import { DocumentsSection } from "../forms/DocumentsSection";
import { TrainingSection } from "../forms/TrainingSection";

export function VolunteerProfile(props) {
    // Can either be passed a volunteer or an id
    const { passedVolunteer } = props;
    const { id } = useParams()
    const [searchParams, setSearchParams] = useSearchParams();
    const [isEditing, setIsEditing] = useState(false)
    const { control, handleSubmit, setValue, register, reset, watch, getValues, formState: {
        isDirty,
        isSubmitting,
        isSubmitted,
        isValid,
        errors
    } } = useForm({
        defaultValues: {
            selectedAwards: [], // Set the initial value to an empty string
            selectedTraining: [], // Set the initial value to an empty string
            selectedDocuments: [], // Set the initial value to an empty string
            selectedRoles: [], // Set the initial value to an empty string
        }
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

    const { fields: documentsFields, append: appendDocument, remove: removeDocument } = useFieldArray({
        control,
        name: 'documents'
    })

    const [initialState, setInitialState] = useState(null)
    const selectedAwards = watch('selectedAwards')
    const selectedRoles = watch('selectedRoles')
    const selectedTraining = watch('selectedTraining')
    const selectedDocuments = watch('selectedDocuments')

    const {
        data: volunteer,
        isLoading: fetchingVolunteer,
        isSuccess: fetchingVolunteerSuccess,
        isError: fetchingVolunteerFailed,
        error: volunteerErrorData
    } = useGetVolunteerByIdQuery(id, {
        skip: passedVolunteer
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
                        const achievedDate = new Date(award.achievedDate)
                        const formattedAchievedDate = achievedDate.toISOString().split('T')[0]
                        const givenDate = new Date(award.givenDate)
                        const formattedGivenDate = givenDate.toISOString().split('T')[0]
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
                        const completedOn = new Date(training.completedOn)
                        const formattedCompletedOn = completedOn.toISOString().split('T')[0]
                        return {
                            ...training,
                            completedOn: formattedCompletedOn
                        }
                    })
                    return setValue('training', training)
                }
                if (key === 'documents') {
                    // return an object with name field and isProvided field
                    const documents = fetchedDocuments.map(document => {
                        // find the is provided value from the volunteer
                        const isProvided = volunteer[key].some(volunteerDocument => volunteerDocument.name === document.name)
                        return {
                            name: document.name,
                            isProvided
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

    const trainingCards = trainingFields.map((field, index) => {
        // filter out those that are not in the selected awards
        if (!selectedTraining.includes(field.name)) return null

        return (
            <label key={field.id}>
                Completed On:
                <input type="date" {...register(`training.${index}.completedOn`)} />
            </label>
        )
    })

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

    // useEffect(() => {
    //     if (selectedDocuments && fetchedDocumentsSuccess && documentsFields) {
    //         // go through the awards in the form if it does not appear in the list then add it
    //         selectedDocuments.forEach(document => {
    //             const documentExists = documentsFields.some(field => field.name === document.name)
    //             if (!documentExists) {
    //                 // find the award in the list of fetched awards
    //                 const documentData = fetchedDocuments.find(fetchedDocument => fetchedDocument.name === document.name)
    //                 appendDocument({
    //                     documentId: documentData._id,
    //                     name: documentData.name,
    //                     isProvided: document.isProvided
    //                 }) 
    //             }
    //         })
    //     }
    // }, [appendDocument, documentsFields, fetchedDocuments, fetchedDocumentsSuccess, selectedDocuments])

    const onSubmit = async (data) => {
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

        console.log("Submitting", volunteerToSubmit)
        // TODO: Add error checking
        // TODO: Filter out those not selected
        // TODO: Handle documents
    }

    const handleCancel = () => {
        console.log("Cancelling", initialState)
        reset(initialState)
    }

    return (
        <>
            <Box maxWidth="md" sx={{ m: 2, p: 3, margin: "auto" }}>
                <Card>
                    <CardContent>
                        <form onSubmit={handleSubmit(onSubmit)}> {/* onSubmit={passedVolunteer ? (e) => handleExternalSubmit(e) : (e) => handleSubmit(e)} */}

                            <PersonalInformationSection
                                control={control}
                                isEditing={isEditing}
                            />

                            <RolesSection
                                control={control}
                                isEditing={isEditing}
                                rolesSuccess={rolesSuccess}
                                roles={roles}
                            />

                            <DocumentsSection
                                selectedDocuments={getValues('selectedDocuments')}
                                control={control}
                                isEditing={isEditing}
                            />

                            <AwardsSection
                                fetchedAwardsSuccess={fetchedAwardsSuccess}
                                fetchedAwards={fetchedAwards}
                                awardFields={awardFields}
                                selectedAwards={selectedAwards}
                                control={control}
                                isEditing={isEditing}
                            />

                            <TrainingSection
                                fetchedTrainingSuccess={fetchedTrainingSuccess}
                                fetchedTraining={fetchedTraining}
                                trainingFields={trainingFields}
                                selectedTraining={selectedTraining}
                                control={control}
                                isEditing={isEditing}
                            />

                            {isEditing && <Button variant="outlined" type='submit' disabled={!isDirty || isSubmitting}>Submit</Button>}
                        </form>
                        {isEditing && <Button variant="outlined" type='button' onClick={handleCancel} disabled={!isDirty}>Discard Changes</Button>}
                        {!isEditing && <Button variant="outlined" type='button' disabled={isDirty || isSubmitting} onClick={() => setIsEditing(true)}>{'Edit'}</Button>}
                        {isEditing && !isDirty && <Button variant="outlined" type='button' disabled={isSubmitting} onClick={() => setIsEditing(false)}>{'Cancel'}</Button>}
                    </CardContent>
                </Card>
            </Box>
        </>
    )

}