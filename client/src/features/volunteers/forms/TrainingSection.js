import { Grid, MenuItem } from "@mui/material"
import { TrainingCard } from "./TrainingCard"
import { FormInputSelect } from "./FormInputSelect"

export function TrainingSection({ trainingFields, selectedTraining, control, fetchedTrainingSuccess, fetchedTraining, isEditing, isArchived, isCreateMode }) {
    const trainingCards = trainingFields.map((field, index) => {
        // filter out those that are not in the selected awards
        if (!selectedTraining.includes(field.name)) return null

        return (
            <Grid item xs={12} sm={6} md={4} lg={4} key={field.trainingId}>
                <TrainingCard
                    key={field.trainingId}
                    training={field}
                    index={index}
                    control={control}
                    isEditing={isEditing}
                    isArchived={isArchived}
                    isCreateMode={isCreateMode}
                />
            </Grid>
        )
    })

    return (
        <>
            <FormInputSelect
                id="selectedTraining"
                name="selectedTraining"
                control={control}
                label="Training"
                readOnly={(!isEditing && !isCreateMode) || isArchived}
            >
                {
                    fetchedTrainingSuccess && fetchedTraining && fetchedTraining.map(training => {
                        return <MenuItem key={training.name} value={training.name}>{training.name}</MenuItem>
                    })
                }
            </FormInputSelect >
            <Grid container spacing={3} sx={{ marginTop: -1 }}>
                {trainingCards}
            </Grid>
        </>
    )
}