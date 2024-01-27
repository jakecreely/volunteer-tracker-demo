import { CircularProgress, Grid, MenuItem } from "@mui/material"
import { TrainingCard } from "./TrainingCard"
import { FormInputSelect } from "./FormInputSelect"
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";
import { MissingTrainingCard } from "./MissingTrainingCard";

export function TrainingSection({ trainingFields, selectedTraining, control, fetchedTraining, canEdit, previousSelectedTrainingRef, initialSelectedTraining, setValue, overdueTraining, missingTraining, handleMissing }) {
    const [open, setOpen] = useState(false);

    const handleClose = useCallback(() => {
        setOpen(false);
    }, []);

    const onConfirm = useCallback(() => {
        previousSelectedTrainingRef.current = selectedTraining
        handleClose();
    }, [selectedTraining])

    const onCancel = useCallback(() => {
        if (!previousSelectedTrainingRef.current && initialSelectedTraining) {
            setValue('selectedTraining', initialSelectedTraining, { shouldDirty: true })
        } else {
            setValue('selectedTraining', previousSelectedTrainingRef.current, { shouldDirty: true })
        }
        handleClose();
    }, [initialSelectedTraining, previousSelectedTrainingRef, setValue])

    // TODO: Bug Here
    useEffect(() => {
        if (!initialSelectedTraining) return

        const isMissingGivenTraining = initialSelectedTraining.some(trainingName => !selectedTraining.includes(trainingName))

        if (isMissingGivenTraining) {
            setOpen(true)
        }
    }, [initialSelectedTraining, selectedTraining])

    const trainingCards = useMemo(() => {
        if (!trainingFields || !selectedTraining || !overdueTraining) return []

        return trainingFields.map((field, index) => {
            // filter out those that are not in the selected awards
            if (!selectedTraining.includes(field.name)) return null

            const foundOverdue = overdueTraining.find(overdueTraining => overdueTraining.name === field.name)

            return (
                <Grid item xs={12} sm={6} md={6} lg={6} key={field.trainingId}>
                    <TrainingCard
                        key={field.trainingId}
                        training={field}
                        index={index}
                        control={control}
                        canEdit={canEdit}
                        daysOverdue={foundOverdue ? foundOverdue.daysOverdue : null}
                    />
                </Grid>
            )
        })
    }, [canEdit, control, overdueTraining, selectedTraining, trainingFields])

    const missingTrainingCards = useMemo(() => {
        if (!trainingFields || !selectedTraining || !missingTraining) return []

        return missingTraining.map((field, index) => {
            // filter out those that are not in the selected awards
            if (selectedTraining.includes(field.name)) return null

            return (
                <Grid item xs={12} sm={6} md={6} lg={6} key={field.trainingId}>
                    <MissingTrainingCard
                        key={field.trainingId}
                        training={field}
                        index={index}
                        control={control}
                        canEdit={canEdit}
                        daysOverdue={null}
                        handleMissing={handleMissing}
                    />
                </Grid>
            )
        })
    }, [trainingFields, selectedTraining, missingTraining, control, canEdit, handleMissing])

    if (!trainingFields || !fetchedTraining || !selectedTraining) return (
        <CircularProgress />
    )

    return (
        <>
            <FormInputSelect
                id="selectedTraining"
                name="selectedTraining"
                label="Training"
                control={control}
                readOnly={!canEdit}
            >
                {
                    fetchedTraining.map(training => {
                        return <MenuItem key={training.name} value={training.name}>{training.name}</MenuItem>
                    })
                }
            </FormInputSelect >
            <Grid container spacing={3} sx={{ marginTop: -1 }}>
                {trainingCards}
                {missingTrainingCards}
            </Grid>
            <ConfirmDialog
                title="Remove Completed Training"
                content="Looks like this volunteer completed this training before. Are you sure you want to remove it?
                WARNING: This will also remove any of your unsaved changes to this volunteers training."
                open={open}
                onConfirm={onConfirm}
                onCancel={onCancel}
            />
        </>
    )
}