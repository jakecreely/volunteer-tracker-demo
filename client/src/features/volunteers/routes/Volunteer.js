import { useSearchParams } from "react-router-dom"
import { useDeleteFeedbackDisplay } from "../../../hooks/useDeleteFeedbackDisplay"
import { useUpdateFeedbackDisplay } from "../../../hooks/useUpdateFeedbackDisplay"
import { useDeleteVolunteerMutation, useUpdateVolunteerMutation } from "../../../lib/apiSlice"
import { VolunteerProfile } from "../components/profile/VolunteerProfile"

export function Volunteer() {
    const [, setSearchParams] = useSearchParams()

    const [
        updateVolunteer,
        {
            isLoading: isUpdating,
            isSuccess: updateSuccess,
            isError: updateError,
            error: updateErrorData
        }
    ] = useUpdateVolunteerMutation()

    const [
        deleteVolunteer,
        {
            isLoading: isDeleting,
            isSuccess: deleteSuccess,
            isError: deleteError,
            error: deleteErrorData
        }
    ] = useDeleteVolunteerMutation()


    const onDelete = async (volunteer) => {
        await deleteVolunteer(volunteer)
        setSearchParams({ editing: false })
    }

    const onCancel = () => {
        setSearchParams({ editing: false })
    }

    const onSubmit = async (volunteer) => {
        await updateVolunteer(volunteer)
        setSearchParams({ editing: false })
    }

    const onError = (errors, e) => {
        // Handle errors here specific to the form
    }

    // TODO: onErrors - feedback display here
    const updateFeedbackDisplay = useUpdateFeedbackDisplay("Volunteer", isUpdating, updateSuccess, updateError, updateErrorData)
    const deleteFeedbackDisplay = useDeleteFeedbackDisplay("Volunteer", isDeleting, deleteSuccess, deleteError, deleteErrorData)

    return (
        <>
            <VolunteerProfile
                onDelete={onDelete}
                onSubmit={onSubmit}
                onErrors={onError}
                onCancel={onCancel}
                isCreateMode={false}
            />
            {updateFeedbackDisplay}
            {deleteFeedbackDisplay}
        </>
    )

}