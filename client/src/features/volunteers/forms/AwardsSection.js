import { Box, Grid, MenuItem } from "@mui/material"
import { AwardCard } from "./AwardCard"
import { FormInputSelect } from "./FormInputSelect"
import { UpcomingAwardCard } from "./UpcomingAwardCard"

export function AwardsSection({ awardFields, selectedAwards, upcomingAwards, initialAwards, fetchedAwards, control, canEdit, handleUpcoming }) {
    if (!awardFields) return null
    if (!selectedAwards) return null
    if (!fetchedAwards) return null
    if (!upcomingAwards) return null
    if (!initialAwards) return null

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

    // if not in selected awards but in upcoming awards - show (add due)
    const upcomingAwardCards = upcomingAwards.map((award, index) => {
        if (selectedAwards.includes(award.name)) return null
 
        return (
            <Grid item xs={12} sm={6} md={4} lg={4} key={award.awardId}>
                <UpcomingAwardCard
                    key={award.awardId}
                    award={award}
                    canEdit={canEdit}
                    handleUpcoming={handleUpcoming}
                />
            </Grid>
        )
    })

    // if not in selected awards but in initial awards - show (add due)
    const initialAwardCards = initialAwards.map((award, index) => {
        if (selectedAwards.includes(award.name)) return null

        return (
            <Grid item xs={12} sm={6} md={4} lg={4} key={award.awardId}>
                <Box award={award}>
                    {award.name + " (was given but not selected)"}
                </Box>
            </Grid>
        )
    })

    // // combine and sort awardCards, initialAwardCards and upcomingAwardCards by requiredServiceLength (fetchedAwards) in ascending order
    // const sortedAwardCards = [...awardCards, ...initialAwardCards, ...upcomingAwardCards].sort((a, b) => {
    //     console.log('a', a.props.award.name || a.props.children.props.award.name)
    //     console.log('b', b.props.award.name || b.props.children.props.award.name)
    //     const awardA = fetchedAwards.find(award => award.name === a.props.award.name)
    //     const awardB = fetchedAwards.find(award => award.name === b.props.award.name)

    //     if (!awardA) return 1
    //     if (!awardB) return -1

    //     return awardA.requiredServiceLength - awardB.requiredServiceLength
    // })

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
                {upcomingAwardCards}
                {initialAwardCards}
            </Grid>
        </>
    )
}