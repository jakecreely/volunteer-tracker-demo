// useFormHandling.js
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { VolunteerProfileSchema } from '../components/schemas/VolunteerProfileSchema';

export const useFormHandling = () => {
    const { control, handleSubmit, setValue, reset, watch, getValues, resetField, trigger, formState } = useForm({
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
        resolver: zodResolver(VolunteerProfileSchema)
    });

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

    return {
        control,
        handleSubmit,
        setValue,
        reset,
        watch,
        getValues,
        resetField,
        trigger,
        formState,
        awardFields,
        appendAward,
        removeAward,
        trainingFields,
        appendTraining,
        removeTraining,
        rolesFields,
        appendRole,
        removeRole
    };
};