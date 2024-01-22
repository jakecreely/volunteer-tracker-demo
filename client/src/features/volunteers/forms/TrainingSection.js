import { useGetUpcomingAwardsByVolunteerQuery } from "../../../lib/apiSlice";

export function TrainingSection({ passedVolunteer, id }) {

    const {
        data: fetchedUpcomingTraining,
        isLoading: fetchingUpcomingTraining,
        isSuccess: upcomingTrainingSuccess,
        isError: upcomingTrainingFailed,
        error: upcomingTrainingErrorData
    } = useGetUpcomingAwardsByVolunteerQuery({id: id, days: 0}, {
        skip: passedVolunteer
    })

}