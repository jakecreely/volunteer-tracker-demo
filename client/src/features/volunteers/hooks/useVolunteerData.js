import { useGetAwardsQuery, useGetDocumentsQuery, useGetRolesQuery, useGetTrainingQuery, useGetUpcomingAwardsByVolunteerQuery, useGetUpcomingTrainingByVolunteerQuery, useGetVolunteerByIdQuery } from "../../../lib/apiSlice";

export const useVolunteerData = (id, skipVolunteer) => {
    const { data: awards, isLoading: isLoadingAwards } = useGetAwardsQuery(id);
    const { data: documents, isLoading: isLoadingDocuments } = useGetDocumentsQuery(id);
    const { data: roles, isLoading: isLoadingRoles } = useGetRolesQuery(id);
    const { data: training, isLoading: isLoadingTraining } = useGetTrainingQuery(id);
    const { data: volunteer, isLoading: isLoadingVolunteer } = useGetVolunteerByIdQuery(id, {
        skip: skipVolunteer
    });
    const { data: upcomingAwardsResponse, isLoading: isLoadingUpcomingAwards } = useGetUpcomingAwardsByVolunteerQuery({id: id, days: 0}, {
        skip: skipVolunteer
    })
    const { data: upcomingTrainingResponse, isLoading: isLoadingUpcomingTraining } = useGetUpcomingTrainingByVolunteerQuery({id: id, days: 0}, {
        skip: skipVolunteer
    })

    return {
        awards,
        documents,
        roles,
        training,
        volunteer,
        upcomingAwards: upcomingAwardsResponse?.upcomingAwards,
        awardsNotGiven: upcomingAwardsResponse?.awardsNotGiven,
        missingTraining: upcomingTrainingResponse?.missingTraining,
        overdueTraining: upcomingTrainingResponse?.overdueTraining,
        isLoading: isLoadingAwards || isLoadingDocuments || isLoadingRoles || isLoadingTraining || isLoadingVolunteer || isLoadingUpcomingAwards || isLoadingUpcomingTraining
    };
};