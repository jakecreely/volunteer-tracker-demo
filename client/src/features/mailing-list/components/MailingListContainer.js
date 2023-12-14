import { Grid } from "@mui/material"
import { ContentLayout } from "../../../components/ContentLayout"

export const MailingListContainer = ({ children }) => {
    return (
        <ContentLayout>
            <Grid container justifyContent={'center'}>
                <Grid item xs={12} md={12} lg={12}>
                    {children}
                </Grid>
            </Grid>
        </ContentLayout>
    )
}