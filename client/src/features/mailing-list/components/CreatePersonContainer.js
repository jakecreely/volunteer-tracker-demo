import { Grid } from "@mui/material"
import { ContentLayout } from "../../../components/ContentLayout"

export const CreatePersonContainer = ({ children }) => {
    return (
        <ContentLayout>
            <Grid container justifyContent={'center'}>
                <Grid item xs={12} md={8} lg={6}>
                    {children}
                </Grid>
            </Grid>
        </ContentLayout>
    )
}