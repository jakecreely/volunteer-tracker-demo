import { Select, MenuItem, FormControlLabel, Checkbox, TextField, FormLabel, FormGroup, Grid, InputLabel, FormControl, InputAdornment } from '@mui/material'
import { Box } from '@mui/system';
import React from 'react';
import { useGetAwardsQuery, useGetDocumentsQuery, useGetRolesQuery, useGetTrainingQuery } from '../../../features/api/apiSlice';
import { AwardCard } from '../DetailCards/AwardDetailCard';
import { TrainingCard } from '../DetailCards/TrainingDetailCard';
import { DocumentCard } from '../DetailCards/DocumentDetailCard';
const moment = require('moment')

export function EditProfileDetails(props) {

    const {
        data: fetchedAwards,
        isLoading: fetchedAwardsLoading,
        isSuccess: fetchedAwardsSuccess,
        error: fetchedAwardsError
    } = useGetAwardsQuery()

    const {
        data: fetchedTraining,
        isLoading: fetchedTrainingLoading,
        isSuccess: fetchedTrainingSuccess,
        error: fetchedTrainingError
    } = useGetTrainingQuery()

    const {
        data: fetchedRoles,
        isLoading: fetchedRolesLoading,
        isSuccess: fetchedRolesSuccess,
        error: fetchedRolesError
    } = useGetRolesQuery()

    const {
        data: fetchedDocuments,
        isLoading: fetchedDocumentsLoading,
        isSuccess: fetchedDocumentsSuccess,
        error: fetchedDocumentsError
    } = useGetDocumentsQuery()

    if (props.editedVolunteer && props.initialVolunteer) {
        let filteredAwards = props.editedVolunteer.awards.filter(elem => {
            return props.selectedAwards.includes(elem.name)
        })
        console.log("Filtered Awards", filteredAwards)

        // Update the selected awards - just the names of the awards
        // Add the new awards to the volunteer object - with the default values

        let filteredTraining = props.editedVolunteer.training.filter(elem => {
            return props.selectedTraining.includes(elem.name)
        })
        console.log("Filtered Training", filteredTraining)

        return (
            <Grid container spacing={2}>
                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="text"
                        id="name"
                        value={props.editedVolunteer.name}
                        label={"Name: " + props.initialVolunteer.name}
                        onChange={props.handleChange}
                        size="small"
                    />
                </Grid>

                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="number"
                        id="breakDuration"
                        value={props.editedVolunteer.breakDuration}
                        label={"Break Duration: " + props.initialVolunteer.breakDuration}
                        onChange={props.handleChange}
                        InputProps={{
                            endAdornment: <InputAdornment position="end">Days</InputAdornment>
                        }}
                        size="small"
                    />
                </Grid>

                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="date"
                        id="birthday"
                        value={moment(props.editedVolunteer.birthday).format('YYYY-MM-DD')}
                        label={"Birthday"}
                        onChange={props.handleChange}
                        size="small"
                    />
                </Grid>

                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="date"
                        id="startDate"
                        value={moment(props.editedVolunteer.startDate).format('YYYY-MM-DD')}
                        label={"Start Date"}
                        onChange={props.handleChange}
                        size="small"
                    />
                </Grid>

                <Grid item xs={12} sx={{ paddingTop: 0, paddingBottom: 1 }}>
                    <FormControlLabel
                        control={<Checkbox
                            checked={props.editedVolunteer.isArchived}
                            onChange={(e) => props.handleCheckboxChange(e)}
                            name="isArchived"
                            id="isArchived"
                        />}
                        label="Archived"
                    />
                </Grid>
                <Grid item xs={12}>
                    <FormControl fullWidth>
                        <InputLabel id="role-select-helper-text" size="small">Roles</InputLabel>
                        <Select
                            multiple
                            required
                            id="role-select"
                            value={props.editedVolunteer.roles.map(role => { return role.name })}
                            onChange={props.handleSelectedRoles}
                            label="Role"
                            size="small"
                            displayEmpty
                            renderValue={(selected) => {
                                if (selected.length === 0) {
                                    return <em key={0}>{"No Roles"}</em>;
                                } else {
                                    return <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value, index) => {
                                            if (index === selected.length - 1) {
                                                return (
                                                    <Box key={value}>{value}</Box>
                                                )
                                            } else {
                                                return (
                                                    <Box key={value}>{value + ", "}</Box>
                                                )
                                            }
                                        })}
                                    </Box>
                                }
                            }}
                        >
                            {fetchedRolesSuccess && fetchedRoles.map((role) => {
                                return (
                                    <MenuItem value={role.name}>
                                        {role.name}
                                    </MenuItem>
                                )
                            })}
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item sx={{ paddingInline: 3 }}>
                    <Grid
                        container
                        rowSpacing={2}
                        columnSpacing={2}
                        sx={{ paddingTop: 2 }}
                        alignItems="center"
                        justify="center"
                    >
                        {/* TODO: This should be like the other, dropdown whatever is selected has been provided */}
                        {fetchedDocuments.map(document => {
                            // find the document in the volunteer object
                            let foundDocument = props.editedVolunteer.documents.find(elem => {
                                return elem.name === document.name
                            })

                            return (
                                <DocumentCard
                                    foundDocument={foundDocument}
                                    document={document}
                                    isArchived={props.editedVolunteer.isArchived}
                                    edit={true}
                                    handleChange={props.handleDocumentChange}
                                />
                                // <Grid
                                //     item
                                //     xs={6}
                                // >
                                //     <FormControlLabel
                                //         label={document.name}
                                //         labelPlacement={'end'}
                                //         control={
                                //             <Checkbox
                                //                 checked={foundDocument ? foundDocument.isProvided : false}
                                //                 name={document.name}
                                //                 id={document.name}
                                //                 onChange={(e) => props.handleDocumentChange(e)}
                                //             />
                                //         }
                                //     />
                                // </Grid>
                            )
                        }
                        )}
                    </Grid>
                </Grid>

                <Grid item xs={12} sx={{ marginTop: 3 }}>
                    <FormControl fullWidth>
                        <InputLabel id="award-select-helper-text" size="small">Awards</InputLabel>
                        <Select
                            multiple
                            id="award-select"
                            value={props.selectedAwards.map(elem => { return elem })}
                            onChange={props.handleSelectedAwardChange}
                            size='small'
                            label="Awards"
                            fullWidth
                            displayEmpty
                            renderValue={(selected) => {
                                if (selected.length === 0) {
                                    return <em key={0}>{"No Awards"}</em>;
                                } else {
                                    return <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value, index) => {
                                            if (index === selected.length - 1) {
                                                return (
                                                    <Box key={value}>{value}</Box>
                                                )
                                            } else {
                                                return (
                                                    <Box key={value}>{value + ", "}</Box>
                                                )
                                            }
                                        })}
                                    </Box>
                                }
                            }}
                        >
                            {fetchedAwardsSuccess && fetchedAwards.map(award => {
                                return <MenuItem value={award.name}>{award.name}</MenuItem>
                            })}
                        </Select>
                    </FormControl>

                    <Grid container spacing={3} sx={{ marginTop: 0.5 }}>
                        {filteredAwards.map(awardElem => {
                            return (
                                <AwardCard
                                    award={awardElem}
                                    isArchived={props.editedVolunteer.isArchived}
                                    edit={true}
                                    handleAwardChange={props.handleAwardChange}
                                />
                            )
                        })}
                    </Grid>
                </Grid>

                <Grid item xs={12} sx={{ marginTop: 3 }}>
                    <FormControl fullWidth>
                        <InputLabel id="training-select-helper-text" size="small">Training</InputLabel>
                        <Select
                            multiple
                            value={props.selectedTraining.map(elem => { return elem })}
                            onChange={props.handleSelectedTrainingChange}
                            size='small'
                            fullWidth
                            label="Training"
                            displayEmpty
                            renderValue={(selected) => {
                                if (selected.length === 0) {
                                    return <em key={0}>{"No Training"}</em>;
                                } else {
                                    return <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value, index) => {
                                            if (index === selected.length - 1) {
                                                return (
                                                    <Box key={value}>{value}</Box>
                                                )
                                            } else {
                                                return (
                                                    <Box key={value}>{value + ", "}</Box>
                                                )
                                            }
                                        })}
                                    </Box>
                                }
                            }}
                        >
                            {fetchedTrainingSuccess && fetchedTraining.map((training) => {
                                return <MenuItem value={training.name}>{training.name}</MenuItem>
                            })}
                        </Select>
                    </FormControl>

                    <Grid container spacing={3} sx={{ marginTop: 0.5 }}>
                        {filteredTraining.map((trainingElem) => {
                            return (
                                <TrainingCard
                                    training={trainingElem}
                                    isArchived={props.editedVolunteer.isArchived}
                                    edit={true}
                                    handleTrainingChange={props.handleTrainingChange}
                                />
                            )
                        })}
                    </Grid>
                </Grid>
            </Grid>
        )
    }
}