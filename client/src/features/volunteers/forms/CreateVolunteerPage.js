import { useAddVolunteerMutation } from "../../../lib/apiSlice"
import { VolunteerProfile } from "../routes/VolunteerProfile"
import { useCreateFeedbackDisplay } from "../../../hooks/useCreateFeedbackDisplay"

export function CreateVolunteerPage() {

    const [
        createVolunteer,
        {
            isLoading: isCreating,
            isSuccess: createSuccess,
            isError: createError,
            error: createErrorData
        }
    ] = useAddVolunteerMutation()

    const createFeedbackDisplay = useCreateFeedbackDisplay('Volunteer', isCreating, createSuccess, createError, createErrorData)

    const onSubmit = async (volunteer) => {
        const createdVolunteer = await createVolunteer(volunteer)
        console.log(createdVolunteer)
        // redirect to new profile
    }

    return (
        <>
            <VolunteerProfile
                onSubmit={onSubmit}
                isCreateMode={true}
            />
            {createFeedbackDisplay}
        </>
    )

}