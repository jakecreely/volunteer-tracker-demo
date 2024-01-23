import { Checkbox, FormControlLabel } from '@mui/material';
import { Controller } from 'react-hook-form';

export function FormInputCheckbox({ name, control, label, isEditing }) {
    return (
        <Controller
            name={name}
            control={control}
            defaultValue={false}
            render={({ field }) => (
                <FormControlLabel
                    control={
                        <Checkbox
                            onChange={(e) => {
                                if (isEditing) {
                                    field.onChange(e.target.checked);
                                }
                            }}
                            checked={field.value}
                        />
                    }
                    label={label}
                />
            )}
        />
    );
}