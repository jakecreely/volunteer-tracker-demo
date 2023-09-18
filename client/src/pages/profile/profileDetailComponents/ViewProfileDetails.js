import { Select, MenuItem, FormControlLabel, Checkbox, TextField, Grid, InputLabel, FormControl, InputAdornment } from '@mui/material'
import { Box } from '@mui/system';
import React from 'react';
import { useGetAwardsQuery, useGetDocumentsQuery, useGetRolesQuery, useGetTrainingQuery } from '../../../features/api/apiSlice';
import { AwardCard } from '../componentDetails/AwardDetailCard';
import { TrainingCard } from '../componentDetails/TrainingDetailCard';
import { DocumentCard } from '../componentDetails/DocumentDetailCard';
const moment = require('moment')

export function ViewProfileDetails(props) {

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

    if (props.volunteer && fetchedAwards && fetchedDocuments) {
        return (
            <Grid container spacing={2}>
                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="text"
                        id="name"
                        value={props.volunteer.name}
                        label={"Name"}
                        size="small"
                        InputProps={{
                            readOnly: true
                        }}
                    />
                </Grid>

                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="number"
                        id="breakDuration"
                        value={props.volunteer.breakDuration}
                        label={"Break Duration"}
                        InputProps={{
                            endAdornment: <InputAdornment position="end">Days</InputAdornment>,
                            readOnly: true
                        }}
                        size="small"
                    />
                </Grid>

                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="date"
                        id="birthday"
                        value={moment(props.volunteer.birthday).format('YYYY-MM-DD')}
                        label={"Birthday"}
                        InputProps={{
                            readOnly: true
                        }}
                        size="small"
                    />
                </Grid>

                <Grid item md={6} sm={12}>
                    <TextField
                        fullWidth
                        type="date"
                        id="startDate"
                        value={moment(props.volunteer.startDate).format('YYYY-MM-DD')}
                        label={"Start Date"}
                        InputProps={{
                            readOnly: true
                        }}
                        size="small"
                    />
                </Grid>

                <Grid item sx={{ paddingTop: 0, paddingBottom: 1 }}>
                    <FormControlLabel
                        control={<Checkbox
                            checked={props.volunteer.isArchived}
                            name="isArchived"
                            id="isArchived"
                            disabled
                        />}
                        label="Archived"
                    />
                </Grid>
                <Grid item xs={12}>
                    <FormControl fullWidth>
                        <InputLabel id="role-select-helper-text">Roles</InputLabel>
                        <Select
                            multiple
                            id="role-select"
                            value={props.volunteer.roles.map(elem => elem.name)}
                            label="Role"
                            size="small"
                            renderValue={(selected) => {
                                if (selected.length === 0) {
                                    return <em key={0}>{"No Role"}</em>;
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
                            inputProps={{
                                readOnly: true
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
                        {fetchedDocuments.map(document => {
                            let foundDocument = props.volunteer.documents.find(elem => {
                                return elem.name === document.name
                            })
                            return (
                                <DocumentCard
                                    foundDocument={foundDocument}
                                    document={document}
                                    isArchived={props.volunteer.isArchived}
                                    edit={false}
                                />
                            )
                        }
                        )}
                    </Grid>
                </Grid>

                <Grid item xs={12} sx={{ marginTop: 3 }}>
                    <Select
                        multiple
                        value={props.volunteer.awards.map(elem => elem.name)}
                        size='small'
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
                        inputProps={{
                            readOnly: true
                        }}
                    >
                        {fetchedAwardsSuccess && fetchedAwards.map(award => {
                            return <MenuItem value={award.name}>{award.name}</MenuItem>
                        })}
                    </Select>

                    <Grid container spacing={3} sx={{ marginTop: 0.5 }}>
                        {props.volunteer.awards.map(awardElem => {
                            return (
                                <AwardCard
                                    award={awardElem}
                                    isArchived={props.volunteer.isArchived}
                                    edit={false}
                                />
                            )
                        })}
                    </Grid>
                </Grid>

                <Grid item xs={12} sx={{ marginTop: 3 }}>
                    <Select
                        multiple
                        value={props.volunteer.training.map(elem => elem.name)}
                        size='small'
                        fullWidth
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
                        inputProps={{
                            readOnly: true
                        }}
                    >
                        {fetchedTrainingSuccess && fetchedTraining.map((training) => {
                            return <MenuItem value={training.name}>{training.name}</MenuItem>
                        })}
                    </Select>

                    <Grid container spacing={3} sx={{ marginTop: 0.5 }}>
                        {props.volunteer.training.map((trainingElem) => {
                            return (
                                <TrainingCard
                                    training={trainingElem}
                                    isArchived={props.volunteer.isArchived}
                                    edit={false}
                                />
                            )
                        })}
                    </Grid>
                </Grid>
            </Grid>
        )
    }
}