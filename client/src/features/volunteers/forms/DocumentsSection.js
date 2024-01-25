import { Grid } from '@mui/material';
import { FormInputCheckbox } from './FormInputCheckbox';

export function DocumentsSection({ control, selectedDocuments, isEditing, isArchived, isCreateMode }) {
    if (!selectedDocuments) {
        return null
    }

    const documentCheckboxes = selectedDocuments.map((document, index) => (
        <Grid item xs={6} md={4} lg={3} key={document.name}>
            <FormInputCheckbox
                key={document.name}
                name={`selectedDocuments.${index}.isProvided`}
                control={control}
                label={document.name}
                canEdit={(isEditing || isCreateMode) && !isArchived}
            />
        </Grid>
    ))

    return (
        <Grid
            container
            rowSpacing={2}
            columnSpacing={2}
            justifyContent="center" // Center content horizontally
            alignItems="center" // Center content vertically
        >
            {documentCheckboxes}
        </Grid>
    )
}