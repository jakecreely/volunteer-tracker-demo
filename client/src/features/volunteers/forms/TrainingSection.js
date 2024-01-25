import { Grid, MenuItem } from "@mui/material"
import { TrainingCard } from "./TrainingCard"
import { FormInputSelect } from "./FormInputSelect"

export function TrainingSection({ trainingFields, selectedTraining, control, fetchedTraining, canEdit }) {
    if (!trainingFields) return null
    if (!fetchedTraining) return null
    if (!selectedTraining) return null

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
                    canEdit={canEdit}
                />
            </Grid>
        )
    })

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
            </Grid>
        </>
    )
}