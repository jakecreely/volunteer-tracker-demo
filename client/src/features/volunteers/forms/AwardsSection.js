import { Box, Grid, MenuItem } from "@mui/material"
import { AwardCard } from "./AwardCard"
import { FormInputSelect } from "./FormInputSelect"
import { UpcomingAwardCard } from "./UpcomingAwardCard"
import { useEffect, useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

export function AwardsSection({ awardFields, selectedAwards, upcomingAwards, initialAwards, initialSelectedAwards, fetchedAwards, control, canEdit, handleUpcoming, previousSelectedAwardRef, setValue }) {
    const [open, setOpen] = useState(false);

    const handleClose = () => {
        setOpen(false);
    };

    // just continue
    const onConfirm = () => {
        previousSelectedAwardRef.current = selectedAwards
        handleClose();
    }

    // reset selected awards to include the initial award that was removed
    const onCancel = () => {
        if (!previousSelectedAwardRef.current && initialSelectedAwards) {
            setValue('selectedAwards', initialSelectedAwards, { shouldDirty: true })
        } else {
            setValue('selectedAwards', previousSelectedAwardRef.current, { shouldDirty: true })
        }
        handleClose();
    }

    // if selected awards is missing a given award - dialog to confirm adding given award
    useEffect(() => {
        if (!initialSelectedAwards) return
        
        const isMissingGivenAward = initialSelectedAwards.some(awardName => !selectedAwards.includes(awardName))
    
        if (isMissingGivenAward) {
            setOpen(true)
        }
    }, [initialSelectedAwards, selectedAwards])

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
            </Grid>
            <ConfirmDialog
                title="Remove Achieved Award"
                content="Looks like this award has already been achieved by this volunteer. Are you sure you want to remove it?"
                open={open}
                onConfirm={onConfirm}
                onCancel={onCancel}
            />
        </>
    )
}