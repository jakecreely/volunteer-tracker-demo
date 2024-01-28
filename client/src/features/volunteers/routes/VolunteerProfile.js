import moment from "moment";
import { useParams, useSearchParams } from "react-router-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Card, CardContent, Grid } from "@mui/material";
import { PersonalInformationSection } from "../forms/PersonalInformationSection";
import { AwardsSection } from "../forms/AwardsSection";
import { RolesSection } from "../forms/RolesSection";
import { DocumentsSection } from "../forms/DocumentsSection";
import { TrainingSection } from "../forms/TrainingSection";
import { ArchivedBanner } from "../forms/ArchivedBanner";
import { ArchiveSection } from "../forms/ArchiveSection";
import { DeleteVolunteerSection } from "../forms/DeleteVolunteerSection";
import { useFormHandling } from "../hooks/useFormHandling";
import { useVolunteerData } from "../hooks/useVolunteerData";
import { ProfileSkeleton } from "../components/ProfileSkeleton";

export function VolunteerProfile(props) {
    const { passedVolunteer, isCreateMode } = props;
    const { id } = useParams()
    const [searchParams, setSearchParams] = useSearchParams();
    const [isEditing, setIsEditing] = useState(false)
    const [initialState, setInitialState] = useState(null)

    const {
        control,
        handleSubmit,
        setValue,
        reset,
        watch,
        getValues,
        trigger,
        resetField,
        formState: {
            isDirty,
            isSubmitting
        },
        awardFields,
        appendAward,
        removeAward,
        rolesFields,
        appendRole,
        removeRole,
        trainingFields,
        appendTraining,
        removeTraining
    } = useFormHandling();

    const {
        awards,
        documents,
        roles,
        training,
        volunteer,
        upcomingAwards,
        awardsNotGiven,
        missingTraining,
        overdueTraining,
        isLoading
    } = useVolunteerData(id, (passedVolunteer || isCreateMode));

    const selectedAwards = watch('selectedAwards')
    const selectedRoles = watch('selectedRoles')
    const selectedTraining = watch('selectedTraining')
    const selectedDocuments = watch('selectedDocuments')
    const isArchived = watch('isArchived')

    const [previousSelectedAwards, setPreviousSelectedAwards] = useState(null)
    const [previousSelectedTrainings, setPreviousSelectedTrainings] = useState(null)

    useEffect(() => {
        const editModeFromProps = props.isEditing;
        const editModeFromUrl = searchParams.get('editing') === 'true';
        setIsEditing(editModeFromProps || editModeFromUrl);
    }, [props.isEditing, searchParams])

    const handlers = useMemo(() => ({
        roles: (value) => {
            const roleNames = value.map(role => role.name)
            return {
                selectedRoles: roleNames,
                roles: value
            }
        },
        awards: (value) => {
            const awardNames = value.map(award => award.name)
            // format dates
            const formattedAwards = value.map(award => {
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
            return {
                selectedAwards: awardNames,
                awards: formattedAwards
            }
        },
        training: (value) => {
            const trainingNames = value.map(training => training.name)
            const formattedTraining = value.map(training => {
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
            return {
                selectedTraining: trainingNames,
                training: formattedTraining
            }
        },
        documents: (value) => {
            const formattedDocuments = documents.map(document => {
                const matchingDocument = value.find(volunteerDocument => volunteerDocument.documentId === document._id)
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
            return {
                selectedDocuments: formattedDocuments
            }
        },
        birthday: (value) => {
            const date = new Date(value)
            const formattedDate = date.toISOString().split('T')[0]
            return { birthday: formattedDate }
        },
        startDate: (value) => {
            const date = new Date(value)
            const formattedDate = date.toISOString().split('T')[0]
            return { startDate: formattedDate }
        },
        default: (key, value) => {
            return { [key]: value }
        }
    }), [documents])

    useEffect(() => {
        if (!isLoading && !isCreateMode && volunteer) {
            const initialValues = Object.keys(volunteer).reduce((values, key) => {
                if (key === '_id') return values
                if (handlers[key]) {
                    return { ...values, ...handlers[key](volunteer[key]) }
                } else {
                    return { ...values, [key]: volunteer[key] }
                }
            }, {})

            if (!initialState) {
                // initial values and upcoming awards/training are only set on first load
                setInitialState(initialValues)
                reset(initialValues)
            }

        }
    }, [handlers, initialState, isCreateMode, isLoading, reset, volunteer])

    useEffect(() => {
        let formattedUpcomingAwards = null
        let formattedOverdueTraining = null
        if (upcomingAwards && initialState) {
            // format dates
            formattedUpcomingAwards = upcomingAwards.map(award => {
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
        }

        if (overdueTraining && initialState) {
            formattedOverdueTraining = overdueTraining.map(training => {
                // training.name
                // training.completedOn
                // training.dateDue
                // calculate days overdue
                const today = moment();
                const dueDate = moment(training.dateDue);
                const daysOverdue = today.diff(dueDate, 'days');
                return {
                    ...training,
                    daysOverdue
                }
            })
        }

        if (formattedUpcomingAwards && formattedOverdueTraining && missingTraining) {
            setInitialState(prev => {
                return {
                    ...prev,
                    upcomingAwards: formattedUpcomingAwards,
                    overdueTraining: formattedOverdueTraining,
                    missingTraining: missingTraining
                }
            })
        }
    }, [initialState, missingTraining, overdueTraining, upcomingAwards])

    useEffect(() => {
        if (isCreateMode && documents) {
            const initialDocuments = documents.map(document => {
                return {
                    name: document.name,
                    isProvided: false
                }
            })

            const currentValues = getValues()
            currentValues.selectedDocuments = initialDocuments
            reset(currentValues) // might be able to reset field instead
            setInitialState(currentValues)
        }
    }, [documents, getValues, isCreateMode, reset, resetField])

    useSynchronizeItems({
        selectedItems: selectedAwards,
        items: awards,
        itemFields: awardFields,
        appendItem: appendAward,
        removeItem: removeAward,
        mapItem: (award) => {
            return {
                awardId: award.awardId, //TODO: why is this not _id
                name: award.name,
                achievedDate: award.achievedDate || null,
                givenDate: award.givenDate || null,
                isGiven: award.isGiven || false
            }
        },
        initialState: initialState?.awards
    })

    useSynchronizeItems({
        selectedItems: selectedTraining,
        items: training,
        itemFields: trainingFields,
        appendItem: appendTraining,
        removeItem: removeTraining,
        mapItem: (training) => {
            return {
                trainingId: training._id,
                name: training.name,
                completedOn: training.completedOn || null,
                needsRetraining: training.needsRetraining || false
            }
        },
        initialState: initialState?.training
    })

    useSynchronizeItems({
        selectedItems: selectedRoles,
        items: roles,
        itemFields: rolesFields,
        appendItem: appendRole,
        removeItem: removeRole,
        mapItem: (role) => {
            return {
                roleId: role._id,
                name: role.name
            }
        },
        initialState: initialState?.roles
    })

    const onSubmit = async (data) => {
        const filteredAwards = data.awards.filter(award => selectedAwards.includes(award.name))
        const filteredTraining = data.training.filter(training => selectedTraining.includes(training.name))
        const filteredRoles = data.roles.filter(role => selectedRoles.includes(role.name))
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
                props.onSubmit(volunteerToSubmit)
                reset(data) // if successful, reset the form with the new values
                setInitialState(data) // 
            } catch (e) {
                console.log(e)
            }
        }
    }

    const onError = (errors, e) => {
        console.log(errors)
        if (props.onError) {
            props.onError(errors, e)
        }
    }

    const handleCancel = () => {
        console.log("cancel", initialState)
        reset(initialState)
        if (props.onCancel) {
            props.onCancel()
        }
    }

    const handleDelete = () => {
        if (props.onDelete) {
            props.onDelete(id)
        }
    }

    const handleEdit = () => {
        setSearchParams({ editing: true })
    }

    const handleUpcoming = (award) => {
        const currentSelectedAwards = getValues('selectedAwards')
        const updatedSelectedAwards = [...currentSelectedAwards, award.name]
        setValue('selectedAwards', updatedSelectedAwards)

        appendAward({
            awardId: award.awardId,
            name: award.name,
            achievedDate: award.achievedDate || null,
            givenDate: award.givenDate || null,
            isGiven: award.isGiven || false
        })

        setSearchParams({ editing: true })
    }

    const handleMissing = (training) => {
        const currentSelectedTraining = getValues('selectedTraining')
        const updatedSelectedTraining = [...currentSelectedTraining, training.name]
        setValue('selectedTraining', updatedSelectedTraining)

        appendTraining({
            trainingId: training.trainingId,
            name: training.name,
            completedOn: training.completedOn || null,
            needsRetraining: training.needsRetraining || false
        })

        setSearchParams({ editing: true })
    }

    const handlePreviousSelectedAward = useCallback((value) => {
        setPreviousSelectedAwards(value)
    }, [])

    const handlePreviousSelectedTraining = useCallback((value) => {
        setPreviousSelectedTrainings(value)
    }, [])

    const canEdit = (isEditing || isCreateMode) && !isArchived

    if (isLoading) {
        return <Box maxWidth="md" sx={{ m: 2, p: 3, margin: "auto" }}>
            <ProfileSkeleton />
        </Box>
    }

    return (
        <>
            <Box maxWidth="md" sx={{ m: 2, p: 3, margin: "auto" }}>
                <Card>
                    <CardContent>
                        <form onSubmit={handleSubmit(onSubmit, onError)}> {/* onSubmit={passedVolunteer ? (e) => handleExternalSubmit(e) : (e) => handleSubmit(e)} */}
                            <Grid container spacing={2}>

                                {isArchived && <Grid item xs={12}>
                                    <ArchivedBanner />
                                </Grid>}

                                <Grid item xs={12}>
                                    <PersonalInformationSection
                                        control={control}
                                        canEdit={canEdit}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <RolesSection
                                        control={control}
                                        canEdit={canEdit}
                                        roles={roles}
                                    />
                                </Grid>

                                <Grid item margin="auto">
                                    <DocumentsSection
                                        selectedDocuments={selectedDocuments}
                                        control={control}
                                        canEdit={canEdit}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <AwardsSection
                                        fetchedAwards={awards}
                                        awardFields={awardFields}
                                        selectedAwards={selectedAwards}
                                        upcomingAwards={initialState?.upcomingAwards}
                                        initialSelectedAwards={initialState?.selectedAwards}
                                        previousSelectedAwards={previousSelectedAwards}
                                        handlePreviousSelectedAward={handlePreviousSelectedAward}
                                        setValue={setValue}
                                        control={control}
                                        canEdit={canEdit}
                                        handleUpcoming={handleUpcoming}
                                    />
                                </Grid>

                                <Grid item xs={12} sx={{ marginTop: 1 }}>
                                    <TrainingSection
                                        fetchedTraining={training}
                                        trainingFields={trainingFields}
                                        selectedTraining={selectedTraining}
                                        control={control}
                                        canEdit={canEdit}
                                        previousSelectedTrainings={previousSelectedTrainings}
                                        handlePreviousSelectedTraining={handlePreviousSelectedTraining}
                                        handleMissing={handleMissing}
                                        setValue={setValue}
                                        overdueTraining={initialState?.overdueTraining}
                                        missingTraining={initialState?.missingTraining}
                                        initialSelectedTraining={initialState?.selectedTraining}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <ArchiveSection
                                        control={control}
                                        setValue={setValue}
                                        canEdit={isEditing || isCreateMode}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <Grid container justifyContent='space-between'>
                                        <Grid item>
                                            <DeleteVolunteerSection
                                                isEditing={isEditing}
                                                isArchived={isArchived}
                                                handleDelete={handleDelete}
                                            />
                                        </Grid>
                                        <Grid item>
                                            <Grid container spacing={1}>
                                                <Grid item>
                                                    <CancelButton
                                                        isEditing={isEditing}
                                                        isCreateMode={isCreateMode}
                                                        isDirty={isDirty}
                                                        isSubmitting={isSubmitting}
                                                        handleCancel={handleCancel}
                                                    />
                                                </Grid>
                                                <Grid item>
                                                    <EditButton
                                                        isEditing={isEditing}
                                                        isCreateMode={isCreateMode}
                                                        isDirty={isDirty}
                                                        isSubmitting={isSubmitting}
                                                        handleEdit={handleEdit}
                                                    />
                                                </Grid>
                                                <Grid item>
                                                    <SubmitButton
                                                        isEditing={isEditing}
                                                        isCreateMode={isCreateMode}
                                                        isDirty={isDirty}
                                                        isSubmitting={isSubmitting}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </form>
                    </CardContent>
                </Card>
            </Box>
        </>
    )
}

function SubmitButton({ isEditing, isCreateMode, isDirty, isSubmitting }) {
    if (isEditing || isCreateMode) {
        return (
            <Button
                type='submit'
                variant="contained"
                disabled={!isDirty || isSubmitting}
            >
                {isCreateMode ? 'Create' : 'Save'}
            </Button>
        )
    } else {
        return null
    }
}

function CancelButton({ isEditing, isCreateMode, isDirty, isSubmitting, handleCancel }) {
    if (isEditing || (isCreateMode && isDirty)) {
        return (
            <Button
                type='button'
                variant="outlined"
                disabled={isSubmitting}
                onClick={handleCancel}
            >
                {isDirty ? 'Discard Changes' : 'Cancel'}
            </Button>
        )
    } else {
        return null
    }
}

function EditButton({ isEditing, isCreateMode, isDirty, isSubmitting, handleEdit }) {
    if (!isEditing && !isCreateMode) {
        return (
            <Button
                type='button'
                variant="outlined"
                disabled={isSubmitting}
                onClick={handleEdit}
            >
                Edit
            </Button>
        )
    } else {
        return null
    }
}

function useSynchronizeItems({ selectedItems, items, itemFields, appendItem, removeItem, mapItem, initialState }) {
    useEffect(() => {
        if (selectedItems && itemFields && items && initialState) {
            selectedItems.forEach(itemName => {
                const itemExists = itemFields.some(field => field.name === itemName)
                if (!itemExists) {
                    const itemInInitialState = initialState.find(item => item.name === itemName)
                    if (itemInInitialState) {
                        appendItem(mapItem(itemInInitialState))
                    } else {
                        const itemData = items.find(fetchedItem => fetchedItem.name === itemName)
                        appendItem(mapItem(itemData))
                    }
                }
            })

            itemFields.forEach((field, index) => {
                if (!selectedItems.includes(field.name)) {
                    removeItem(index);
                }
            })
        }
    }, [appendItem, itemFields, items, selectedItems, mapItem, initialState, removeItem])
}