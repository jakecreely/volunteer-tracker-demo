import { Grid, MenuItem } from "@mui/material"
import { AwardCard } from "./AwardCard"
import { FormInputSelect } from "./FormInputSelect"

export function AwardsSection({ awardFields, selectedAwards, fetchedAwards, control, canEdit }) {
    if (!awardFields) return null
    if (!selectedAwards) return null
    if (!fetchedAwards) return null

    const awardCards = awardFields.map((field, index) => {
        // filter out those that are not in the selected awards
        if (!selectedAwards.includes(field.name)) return null

        return (
            <Grid item xs={12} sm={6} md={4} lg={4} key={field.awardId}>
                <AwardCard
                    key={field.awardId}
                    award={field}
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
                id="selectedAwards"
                name="selectedAwards"
                control={control}
                label="Awards"
                readOnly={!canEdit}
            >
                {
                    fetchedAwards.map(award => {
                        return <MenuItem key={award.name} value={award.name}>{award.name}</MenuItem>
                    })
                }
            </FormInputSelect >
            <Grid container spacing={3} sx={{ marginTop: -1 }}>
                {awardCards}
            </Grid>
        </>
    )
}