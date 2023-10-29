import { useGetRolesQuery } from '../../../lib/apiSlice'
import { RoleTable } from './RoleTable'
import { LoadingTableSkeleton } from '../../../components/LoadingTableSkeleton'
import { NoRoles } from './NoRoles'
import { useReadFeedbackDisplay } from '../../../hooks/useReadFeedbackDisplay'
import { Box } from '@mui/material'

export function RolesList() {
    const {
        data: fetchedRoles,
        isLoading: fetchedRolesLoading,
        isSuccess: fetchedRolesSuccess,
        isError: isFetchedRolesError,
        error: fetchedRolesError
    } = useGetRolesQuery()

    const fetchedFeedbackDisplay = useReadFeedbackDisplay('Roles', fetchedRolesLoading, fetchedRolesSuccess, isFetchedRolesError, fetchedRolesError)

    if (fetchedRolesLoading) return (<LoadingTableSkeleton />)
    if (fetchedRolesError) return (<Box>Error fetching roles. Please try again later. {fetchedFeedbackDisplay}</Box>)

    if (fetchedRolesSuccess && fetchedRoles.length > 0) {
        return (<RoleTable roles={fetchedRoles} />)
    } else {
        return (<NoRoles />)
    }
}