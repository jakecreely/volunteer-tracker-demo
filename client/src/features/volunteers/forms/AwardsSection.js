import { Box, Grid, MenuItem, Select } from "@mui/material"
import { AwardCard } from "./AwardCard"
import { Controller } from "react-hook-form"
import { SelectInput } from "./SelectInput"

export function AwardsSection({ fetchedAwardsSuccess, fetchedAwards, register, ...props }) {
    const awardCards = props.awardFields.map((field, index) => {
        // filter out those that are not in the selected awards
        if (!props.selectedAwards.includes(field.name)) return null

        return (
            <Grid item xs={12} sm={6} md={4} lg={4} key={field.awardId}>
                <AwardCard
                    key={field.awardId}
                    award={field}
                    index={index}
                    control={props.control}
                    isEditing={props.isEditing}
                />
            </Grid>
        )
    })

    return (
        <>
            <SelectInput
                id="selectedAwards"
                name="selectedAwards"
                control={props.control}
                label="Awards"
                disabled={false}
                readOnly={!props.isEditing}
            >
                {
                    fetchedAwardsSuccess && fetchedAwards && fetchedAwards.map(award => {
                        return <MenuItem key={award.name} value={award.name}>{award.name}</MenuItem>
                    })
                }
            </SelectInput >
            <Grid container spacing={3} sx={{ marginTop: -1 }}>
                {awardCards}
            </Grid>
        </>
    )
}