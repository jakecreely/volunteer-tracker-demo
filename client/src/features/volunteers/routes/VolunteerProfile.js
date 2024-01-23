import { useParams, useSearchParams } from "react-router-dom";
import { useGetAwardsQuery, useGetDocumentsQuery, useGetRolesQuery, useGetTrainingQuery, useGetVolunteerByIdQuery } from "../../../lib/apiSlice";
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from 'react-hook-form'
import { light } from "@mui/material/styles/createPalette";
import { TextInput } from "../forms/TextInput";
import { SelectInput } from "../forms/SelectInput";
import { MenuItem } from "../../dashboard/components/MenuItem";
import { ListItemText } from "@mui/material";

export function VolunteerProfile(props) {
    // Can either be passed a volunteer or an id
    const { passedVolunteer } = props;
    const { id } = useParams()
    const [searchParams, setSearchParams] = useSearchParams();
    const isEditing = props.isEditing || searchParams.get('editing') === 'true'
    const { control, handleSubmit, setValue, register, reset, watch, getValues, } = useForm({defaultValues: {
        selectedAwards: '', // Set the initial value to an empty string
        selectedTraining: '', // Set the initial value to an empty string
        selectedDocuments: '', // Set the initial value to an empty string
        selectedRoles: '', // Set the initial value to an empty string
    }})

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

    const awardCards = awardFields.map((field, index) => {
        // filter out those that are not in the selected awards
        if (!selectedAwards.includes(field.name)) return null

        return (
            <label key={field.id}>
                Award Date:
                <input type="date" {...register(`awards.${index}.achievedDate`)} />
            </label>
        )
    })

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

    const documentCheckboxes = selectedDocuments && getValues('selectedDocuments').map((document, index) => (
        <label key={document.name}>
            <input type="checkbox" {...register(`selectedDocuments.${index}.isProvided`)} />
            {document.name}
        </label>
    ))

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
        console.log("Submitting", data)
        // TODO: Add error checking
        // TODO: Filter out those not selected
        // TODO: Handle documents
    }

    const handleCancel = () => {
        console.log("Cancelling", initialState)
        reset(initialState)
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <TextInput
                name="name"
                control={control}
                label="Name"
                disabled={false}
                type="text"
            />

            <TextInput
                name="birthday"
                control={control}
                label="Birthday"
                disabled={false}
                type="date"
            />

            <TextInput
                name="startDate"
                control={control}
                label="Start Date"
                disabled={false}
                type="date"
            />

            <TextInput
                name="breakDuration"
                control={control}
                label="Break Duration"
                disabled={false}
                type="number"
            />

            <SelectInput 
                id="selectedRoles"
                name="selectedRoles"
                control={control}
                label="Roles"
                disabled={false}
            >
                {
                    rolesSuccess && roles && roles.map(role => {
                        console.log(role.name)
                        return <MenuItem value={role.name} key={role._id}>
                            <ListItemText primary={role.name} />
                        </MenuItem>     
                    })
                }
            </SelectInput>

            <label>
                Selected Roles
            </label>
            <select {...register('selectedRoles')} multiple>
                {
                    rolesSuccess && roles && roles.map(role => {
                        return <MenuItem value={role.name} key={role._id}>{role.name}</MenuItem>     
                    })
                }
            </select>
            <label>
                Selected Awards
            </label>
            <select {...register('selectedAwards')} multiple>
                {
                    fetchedAwardsSuccess && fetchedAwards && fetchedAwards.map(award => {
                        return <option key={award.name} value={award.name}>{award.name}</option>
                    })
                }
            </select>
            {awardCards}
            <label>
                Selected Training
            </label>
            <select {...register('selectedTraining')} multiple>
                {
                    fetchedTrainingSuccess && fetchedTraining && fetchedTraining.map(training => {
                        return <option key={training.name} value={training.name}>{training.name}</option>
                    })
                }
            </select>
            {trainingCards}
            {documentCheckboxes}
            <button type='button' onClick={handleCancel}>Cancel</button>
            <button type='submit'>Submit</button>
        </form>
    )

}