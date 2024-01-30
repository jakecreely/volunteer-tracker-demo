import { Box, Button, FormControl, Grid, MenuItem, Paper } from '@mui/material';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FormInputCheckbox } from '../../../components/forms/FormInputCheckbox';
import { FormInputSelect } from '../../../components/forms/FormInputSelect';
import { FormInputText } from '../../../components/forms/FormInputText';

export function FilterVolunteers(props) {

    const navigate = useNavigate()

    return (
        <React.Fragment>
            <Box component={Paper} mb={2}>
                <Box component="form" onSubmit={props.handleSubmit}>
                    <FormControl fullWidth>
                        <Grid container direction='column' p={2} rowGap={1} justifyContent="space-between">
                            <Grid item>
                                <Grid container spacing={2}>
                                    <Grid item xs={3}>
                                        <FormInputText
                                            name="name"
                                            control={props.control}
                                            label="Name To Filter"
                                            readOnly={false}
                                            type="text"
                                        />
                                    </Grid>
                                    <Grid item xs={5}>
                                        <FormInputSelect
                                            name="roles"
                                            control={props.control}
                                            label="Filter by Role"
                                            readOnly={false}
                                        >
                                            {props.roles && props.roles.map(elem => {
                                                return <MenuItem key={elem._id} value={elem.name}>{elem.name}</MenuItem>
                                            })}
                                        </FormInputSelect>
                                    </Grid>
                                    <Grid item xs={4}>
                                        <FormInputCheckbox
                                            name="archived"
                                            control={props.control}
                                            label="Show Archived"
                                            canEdit={true}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid item>
                                <Grid container justifyContent='space-between'>
                                    <Grid item>
                                        <Button
                                            variant='outlined'
                                            color='secondary'
                                            onClick={(e) => props.handleReset(e)}
                                        >
                                            Reset Filters
                                        </Button>
                                    </Grid>
                                    <Grid item>
                                        <Button
                                            variant="outlined"
                                            color="secondary"
                                            onClick={() => navigate('/dashboard/volunteers/create')}
                                        >
                                            Create Volunteer
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                    </FormControl>
                </Box>
            </Box>
        </React.Fragment >
    )
}