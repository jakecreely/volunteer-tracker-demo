import { CircularProgress, Grid, MenuItem } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormInputSelect } from "../../../../components/forms/FormInputSelect";
import { ConfirmDialog } from "../../../../components/ConfirmDialog";
import { MissingTrainingCard } from "./MissingTrainingCard";
import { TrainingCard } from "./TrainingCard";

export function TrainingSection({ trainingFields, selectedTraining, control, fetchedTraining, canEdit, previousSelectedTrainings, initialSelectedTraining, setValue, overdueTraining, missingTraining, handleMissing, handlePreviousSelectedTraining }) {
    const [open, setOpen] = useState(false);
    const [sortedCards, setSortedCards] = useState([])

    const handleClose = useCallback(() => {
        setOpen(false);
    }, []);

    const onConfirm = useCallback(() => {
        handleClose();
    }, [handleClose])

    const onCancel = useCallback(() => {
        if (!previousSelectedTrainings && initialSelectedTraining) {
            setValue('selectedTraining', initialSelectedTraining, { shouldDirty: true })
        } else {
            setValue('selectedTraining', previousSelectedTrainings, { shouldDirty: true })
        }
        handleClose();
    }, [handleClose, initialSelectedTraining, previousSelectedTrainings, setValue])

    // TODO: Bug Here
    useEffect(() => {
        if (!initialSelectedTraining) return

        const isMissingGivenTraining = initialSelectedTraining.some(trainingName => !selectedTraining.includes(trainingName))

        if (isMissingGivenTraining) {
            setOpen(true)
        }
    }, [initialSelectedTraining, selectedTraining])

    const trainingCards = useMemo(() => {
        if (!trainingFields || !selectedTraining) return []

        const overdueTrainingList = overdueTraining ? overdueTraining : []

        return trainingFields
            .filter(training => selectedTraining.includes(training.name))
            .map((field, index) => {
                const foundOverdue = overdueTrainingList.find(overdueTraining => overdueTraining.name === field.name)

                return (
                    <TrainingCard
                        key={field.trainingId}
                        training={field}
                        index={index}
                        control={control}
                        canEdit={canEdit}
                        daysOverdue={foundOverdue ? foundOverdue.daysOverdue : null}
                    />
                )
            })
    }, [canEdit, control, overdueTraining, selectedTraining, trainingFields])

    const missingTrainingCards = useMemo(() => {
        if (!trainingFields || !selectedTraining || !missingTraining) return []

        return missingTraining
            .filter(award => !selectedTraining.includes(award.name))
            .map((field, index) => {
                return (
                    <MissingTrainingCard
                        key={field.trainingId}
                        training={field}
                        canEdit={canEdit}
                        handleMissing={handleMissing}
                    />
                )
            })
    }, [trainingFields, selectedTraining, missingTraining, canEdit, handleMissing])

    useEffect(() => {
        if (!trainingCards || !missingTrainingCards || !fetchedTraining) {
            return;
        }

        // sort by name
        trainingCards.sort((a, b) => {
            const aAward = fetchedTraining.find(trainingName => trainingName === a.props.training.name);
            const bAward = fetchedTraining.find(trainingName => trainingName === b.props.training.name);

            if (aAward && bAward) {
                return aAward.name.localeCompare(bAward.name);
            }

            return 0;
        })

        missingTrainingCards.sort((a, b) => {
            const aAward = fetchedTraining.find(trainingName => trainingName === a.props.training.name);
            const bAward = fetchedTraining.find(trainingName => trainingName === b.props.training.name);

            if (aAward && bAward) {
                return aAward.name.localeCompare(bAward.name);
            }

            return 0;
        })

        const combinedCards = [...trainingCards, ...missingTrainingCards];

        setSortedCards(combinedCards);

    }, [fetchedTraining, missingTrainingCards, trainingCards]);

    if (!trainingFields || !fetchedTraining || !selectedTraining || !sortedCards) return (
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
                handleValue={handlePreviousSelectedTraining}
            >
                {
                    fetchedTraining.map(training => {
                        return <MenuItem key={training.name} value={training.name}>{training.name}</MenuItem>
                    })
                }
            </FormInputSelect >
            <Grid container spacing={3} sx={{ marginTop: -1 }}>
                {sortedCards.map((card, index) => {
                    return (
                        <Grid item xs={12} sm={6} md={6} lg={6} key={index}>
                            {card}
                        </Grid>
                    )
                })}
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