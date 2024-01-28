import { Checkbox, FormControlLabel, Skeleton } from '@mui/material';
import { Controller } from 'react-hook-form';

export function FormInputCheckbox({ name, control, label, canEdit, isLoading, onToggle }) {
    if (isLoading) {
        return <Skeleton variant="text" width={100} height={30} />
    }

    return (
        <Controller
            name={name}
            control={control}
            defaultValue={false}
            render={({ field, fieldState: {
                error,
                isDirty
            },
                formState,
            }) => (
                <FormControlLabel
                    control={
                        <Checkbox
                            onChange={(e) => {
                                if (canEdit) {
                                    field.onChange(e.target.checked);
                                    if (onToggle) {
                                        onToggle(e.target.checked);
                                    }
                                }
                            }}
                            checked={field.value}
                        />
                    }
                    label={isDirty ? `${label} *` : label}
                />
            )}
        />
    );
}