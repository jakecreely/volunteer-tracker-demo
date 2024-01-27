import { CircularProgress, Grid, MenuItem } from "@mui/material"
import { AwardCard } from "./AwardCard"
import { FormInputSelect } from "./FormInputSelect"
import { UpcomingAwardCard } from "./UpcomingAwardCard"
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

export function AwardsSection({ awardFields, selectedAwards, upcomingAwards, initialAwards, initialSelectedAwards, fetchedAwards, control, canEdit, handleUpcoming, previousSelectedAwardRef, setValue }) {
    const [open, setOpen] = useState(false);
    const [sortedCards, setSortedCards] = useState([])

    const handleClose = useCallback(() => {
        setOpen(false);
    }, []);

    // just continue
    const onConfirm = useCallback(() => {
        previousSelectedAwardRef.current = selectedAwards
        handleClose();
    }, [previousSelectedAwardRef, selectedAwards])

    // reset selected awards to include the initial award that was removed
    const onCancel = useCallback(() => {
        if (!previousSelectedAwardRef.current && initialSelectedAwards) {
            setValue('selectedAwards', initialSelectedAwards, { shouldDirty: true })
        } else {
            setValue('selectedAwards', previousSelectedAwardRef.current, { shouldDirty: true })
        }
        handleClose();
    }, [initialSelectedAwards, previousSelectedAwardRef, setValue])

    const awardCards = useMemo(() => {
        if (!awardFields || !selectedAwards) return []

        return awardFields
            .filter(field => selectedAwards.includes(field.name))
            .map((field, index) => (
                <Grid item xs={12} sm={6} md={4} lg={4} key={field.awardId}>
                    <AwardCard
                        key={field.awardId}
                        award={field}
                        index={index}
                        control={control}
                        canEdit={canEdit}
                    />
                </Grid>
            ))
    }, [awardFields, canEdit, control, selectedAwards]);

    const upcomingAwardCards = useMemo(() => {
        if (!upcomingAwards) return []

        return upcomingAwards
            .filter(award => !selectedAwards.includes(award.name))
            .map((award, index) => (
                <Grid item xs={12} sm={6} md={4} lg={4} key={award.awardId}>
                    <UpcomingAwardCard
                        key={award.awardId}
                        award={award}
                        canEdit={canEdit}
                        handleUpcoming={handleUpcoming}
                    />
                </Grid>
            ))
    }, [canEdit, handleUpcoming, selectedAwards, upcomingAwards]);

    useEffect(() => {
        if (!awardCards || !upcomingAwardCards || !fetchedAwards) {
            return;
        }
    
        const combinedCards = [...awardCards, ...upcomingAwardCards];
    
        combinedCards.sort((a, b) => {
            const aAward = fetchedAwards.find(award => award.name === a.props.children.props.award.name);
            const bAward = fetchedAwards.find(award => award.name === b.props.children.props.award.name);
    
            const aLength = aAward ? aAward.requiredServiceLength : 0;
            const bLength = bAward ? bAward.requiredServiceLength : 0;
    
            return aLength - bLength;
        });
    
        setSortedCards(combinedCards);
    }, [awardCards, upcomingAwardCards, fetchedAwards]);

    // if selected awards is missing a given award - dialog to confirm adding given award
    useEffect(() => {
        if (!initialSelectedAwards) return

        const isMissingGivenAward = initialSelectedAwards.some(awardName => !selectedAwards.includes(awardName))

        if (isMissingGivenAward) {
            setOpen(true)
        }
    }, [initialSelectedAwards, selectedAwards])

    if (!awardFields || !selectedAwards || !fetchedAwards || !upcomingAwards || !initialAwards) {
        return <CircularProgress />;
    }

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
                {sortedCards}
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