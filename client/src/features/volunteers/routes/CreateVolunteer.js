import { useAddVolunteerMutation } from "../../../lib/apiSlice"
import { VolunteerProfile } from "../components/profile/VolunteerProfile"
import { useCreateFeedbackDisplay } from "../../../hooks/useCreateFeedbackDisplay"
import { useNavigate } from "react-router-dom"

export function CreateVolunteer() {    
    const navigate = useNavigate()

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
        const createdVolunteerId = createdVolunteer.data._id
        navigate(`/dashboard/volunteers/${createdVolunteerId}`)
    }
    
    const onCancel = () => {
        console.log('cancel in create')
    }

    return (
        <>
            <VolunteerProfile
                onSubmit={onSubmit}
                onCancel={onCancel}
                isCreateMode={true}
            />
            {createFeedbackDisplay}
        </>
    )

}