import { useGetAwardsQuery, useGetDocumentsQuery, useGetRolesQuery, useGetTrainingQuery, useGetVolunteerByIdQuery } from "../../../lib/apiSlice";

export const useVolunteerData = (id, skipVolunteer) => {
    const { data: awards, isLoading: isLoadingAwards } = useGetAwardsQuery(id);
    const { data: documents, isLoading: isLoadingDocuments } = useGetDocumentsQuery(id);
    const { data: roles, isLoading: isLoadingRoles } = useGetRolesQuery(id);
    const { data: training, isLoading: isLoadingTraining } = useGetTrainingQuery(id);
    const { data: volunteer, isLoading: isLoadingVolunteer } = useGetVolunteerByIdQuery(id, {
        skip: skipVolunteer
    });

    return {
        awards,
        documents,
        roles,
        training,
        volunteer,
        isLoading: isLoadingAwards || isLoadingDocuments || isLoadingRoles || isLoadingTraining || isLoadingVolunteer
    };
};