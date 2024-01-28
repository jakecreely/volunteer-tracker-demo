import React, { useCallback, useEffect, useState } from "react";
import { FilterVolunteers } from "../components/FilterVolunteers";
import { useGetRolesQuery, useGetVolunteersQuery } from "../../../lib/apiSlice";
import { ContentLayout } from "../../../components/ContentLayout";
import { VolunteersList } from "../components/VolunteersList";
import { useSearchParams } from "react-router-dom";
import { StatusSnackbar } from "../../../components/StatusSnackbar";
import { useForm } from "react-hook-form";

export function Volunteers() {
    const [filteredVolunteerData, setFilteredVolunteerData] = useState([])
    const [searchParams, setSearchParams] = useSearchParams()
    const [feedbackDisplay, setFeedbackDisplay] = useState(null)

    const { setValue, watch, reset, control, formState: { isDirty } } = useForm({
        defaultValues: {
            name: '',
            roles: [],
            archived: false
        }
    })

    const roles = watch('roles')
    const name = watch('name')
    const archived = watch('archived')

    useEffect(() => {
        if (searchParams.get('name')) {
            setValue('name', searchParams.get('name'))
        }
        if (searchParams.get('roles')) {
            setValue('roles', searchParams.get('roles').split(','))
        }
        if (searchParams.get('archived')) {
            setValue('archived', searchParams.get('archived') === 'true')
        }
    }, [searchParams, setValue])

    useEffect(() => {
        setSearchParams({
            name: name,
            roles: roles.join(','),
            archived: archived 
        })
    }, [archived, name, roles, setSearchParams])

    const {
        data: fetchedVolunteers,
        isLoading: fetchingVolunteers,
        isSuccess: volunteersSuccess,
        isError: volunteersFailed,
        error: volunteersErrorData
    } = useGetVolunteersQuery()

    const {
        data: fetchedRoles,
        isLoading: fetchingRoles,
        isSuccess: rolesSuccess,
        isError: rolesFailed,
        error: rolesErrorData
    } = useGetRolesQuery()

    useEffect(() => {
        // Once both queries are successful, set filtered data to all data
        if (volunteersSuccess && rolesSuccess) {
            setFilteredVolunteerData(fetchedVolunteers)
        }
    }, [volunteersSuccess, rolesSuccess, fetchedVolunteers])

    useEffect(() => {
        if (searchParams.get('imported') === 'true') {
            setFeedbackDisplay(
                <StatusSnackbar
                    statusTitle={"Fixed Volunteers Imported Successfully"}
                    statusType={'success'}
                />
            )
        } else {
            setFeedbackDisplay(null)
        }
    }, [searchParams])

    const handleFilter = useCallback((selectedRoles, nameInput, showArchived) => {
        const filterRoles = async (volunteers) => {
            //If no roles selected, return all data
            if (selectedRoles.length === 0) {
                return volunteers
                //If roles selected, filter data by roles
            } else {
                // Filter volunteers by selected roles
                const filteredVolunteers = volunteers.filter(volunteer => {
                    // Check if any of the volunteer's roles match the selected roles
                    return volunteer.roles.some(role => selectedRoles.includes(role.name));
                });
                return filteredVolunteers;
            }
        }

        const filterName = async (volunteers) => {
            //If no name input, return all data
            if (nameInput === '') {
                return volunteers
                //If name input, filter data by name
            } else {
                // Filter volunteers by name input
                const filteredVolunteers = volunteers.filter(volunteer => {
                    return volunteer.name.toLowerCase().includes(nameInput.toLowerCase());
                });
                return filteredVolunteers;
            }
        }

        const filterArchive = async (volunteers) => {
            if (showArchived) {
                return volunteers
            } else {
                return volunteers.filter(volunteer => !volunteer.isArchived)
            }
        }

        //Run filter functions, so both filters are applied
        filterRoles(fetchedVolunteers).then((data) => {
            filterName(data).then((data) => {
                filterArchive(data).then((filteredData) => {
                    setFilteredVolunteerData(filteredData)
                })
            })
        })
    }, [fetchedVolunteers])

    useEffect(() => {
        if (fetchedVolunteers) {
            handleFilter(roles, name, archived)
        }
    }, [roles, name, archived, handleFilter, fetchedVolunteers])

    const handleReset = ((e) => {
        e.preventDefault()
        reset()
    })

    return (
        <ContentLayout>
            <FilterVolunteers
                roles={fetchedRoles}
                name={name}
                showArchived={archived}
                handleReset={(e) => handleReset(e)}
                control={control}
                isDirty={isDirty}
            />
            <VolunteersList
                volunteers={filteredVolunteerData}
                fetchingVolunteers={fetchingVolunteers}
                volunteersFailed={volunteersFailed}
                volunteersErrorData={volunteersErrorData}
                fetchingRoles={fetchingRoles}
                rolesFailed={rolesFailed}
                rolesErrorData={rolesErrorData}
            />
            {feedbackDisplay}
        </ContentLayout>
    )

}