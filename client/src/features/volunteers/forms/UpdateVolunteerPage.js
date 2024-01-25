import { useSearchParams } from "react-router-dom"
import { useUpdateVolunteerMutation } from "../../../lib/apiSlice"
import { useUpdateFeedbackDisplay } from "../../../hooks/useUpdateFeedbackDisplay"
import { VolunteerProfile } from "../routes/VolunteerProfile"

export function UpdateVolunteerPage() {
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

    const updateFeedbackDisplay = useUpdateFeedbackDisplay("Volunteer", isUpdating, updateSuccess, updateError, updateErrorData)

    const onSubmit = async (volunteer) => {
        await updateVolunteer(volunteer)
        setSearchParams({ editing: false })
    }

    // TODO: onDelete - move up here

    // TODO: onErrors - feedback display here

    return (
        <>
            <VolunteerProfile
                onSubmit={onSubmit}
                isCreateMode={false}
            />
            {updateFeedbackDisplay}
        </>
    )

}