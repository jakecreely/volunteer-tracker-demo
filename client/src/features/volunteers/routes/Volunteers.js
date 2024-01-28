import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { ContentLayout } from "../../../components/ContentLayout";
import { StatusSnackbar } from "../../../components/StatusSnackbar";
import { useGetRolesQuery, useGetVolunteersQuery } from "../../../lib/apiSlice";
import { FilterVolunteers } from "../components/FilterVolunteers";
import { VolunteersList } from "../components/VolunteersList";

export function Volunteers() {
    const [filteredVolunteerData, setFilteredVolunteerData] = useState([])
    const [searchParams, setSearchParams] = useSearchParams()
    const [feedbackDisplay, setFeedbackDisplay] = useState(null)
    const [sortField, setSortField] = useState(null)
    const [sortOrder, setSortOrder] = useState('asc')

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

    const handleSort = useCallback((field) => {
        if (sortField === field) {
            setSortField(field);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc'); // default sort order
        }
    }, [sortField, sortOrder]);

    const sortedVolunteers = useMemo(() => {
        if (!sortField) return filteredVolunteerData
        const sortedData = [...filteredVolunteerData].sort((a, b) => {
            if (typeof a[sortField] === 'number' && typeof b[sortField] === 'number') {
                return sortOrder === 'asc' ? a[sortField] - b[sortField] : b[sortField] - a[sortField];
            } else {
                if (a[sortField] < b[sortField]) return sortOrder === 'asc' ? -1 : 1;
                if (a[sortField] > b[sortField]) return sortOrder === 'asc' ? 1 : -1;
                return 0;
            }
        });
        return sortedData;
    }, [filteredVolunteerData, sortField, sortOrder]);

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
        setSortField(null)
        setSortOrder('asc')
        setFilteredVolunteerData(fetchedVolunteers)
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
                volunteers={sortedVolunteers}
                fetchingVolunteers={fetchingVolunteers}
                volunteersFailed={volunteersFailed}
                volunteersErrorData={volunteersErrorData}
                fetchingRoles={fetchingRoles}
                rolesFailed={rolesFailed}
                rolesErrorData={rolesErrorData}
                sortField={sortField}
                sortOrder={sortOrder}
                handleSort={handleSort}
            />
            {feedbackDisplay}
        </ContentLayout>
    )

}