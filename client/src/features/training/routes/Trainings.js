import { TrainingTable } from '../components/TrainingTable'
import { useGetTrainingQuery } from '../../../lib/apiSlice'
import { LoadingTableSkeleton } from '../../../components/LoadingTableSkeleton'
import { useSearchParams } from 'react-router-dom'
import { BasicError } from '../../../components/BasicError'
import { TrainingContainer } from '../components/TrainingContainer'
import { useEffect, useState } from 'react'
import { StatusSnackbar } from '../../../components/StatusSnackbar'
import { NoTrainings } from '../components/NoTrainings'

export function Trainings() {
    const [feedbackDisplay, setFeedbackDisplay] = useState(null)
    const [searchParams] = useSearchParams();

    const {
        data: fetchedTraining,
        isLoading: isFetchingTraining,
        isSuccess: fetchedTrainingSuccess,
        isError: fetchedTrainingFailed,
        error: fetchedTrainingErrorData
    } = useGetTrainingQuery()

    useEffect(() => {
        if (searchParams.get('created') === 'true') {
            setFeedbackDisplay(
                <StatusSnackbar
                    statusTitle={"Training Created Successfully"}
                    statusType={'success'}
                />
            )
        } else if (searchParams.get('updated') === 'true') {
            setFeedbackDisplay(
                <StatusSnackbar
                    statusTitle={"Training Updated Successfully"}
                    statusType={'success'}
                />
            )
        } else if (searchParams.get('deleted') === 'true') {
            setFeedbackDisplay(
                <StatusSnackbar
                    statusTitle={"Training Deleted Successfully"}
                    statusType={'success'}
                />
            )
        } else {
            setFeedbackDisplay(null)
        }
    }, [searchParams])

    if (isFetchingTraining) return (<LoadingTableSkeleton />)
    if (fetchedTrainingFailed) return (<BasicError error={fetchedTrainingErrorData.data} />)

    if (fetchedTrainingSuccess && fetchedTraining.length > 0) {
        return (
            <TrainingContainer>
                <TrainingTable training={fetchedTraining} />
                {feedbackDisplay}
            </TrainingContainer>
        )
    } else {
        return (
            <TrainingContainer>
                <NoTrainings />
            </TrainingContainer>
        )
    }
}