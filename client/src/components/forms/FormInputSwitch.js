import { Controller } from "react-hook-form";
import { FormControlLabel, Switch } from "@mui/material";
export const FormInputSwitch = ({ name, control, label, canEdit, onToggle }) => {
    return (
        <Controller
            name={name}
            control={control} // control from useForm()
            defaultValue={false}
            render={({ field,
                fieldState: { error, isDirty },
                formState, }) => (
                <>
                    <FormControlLabel control={
                        <Switch
                            onChange={(e) => {
                                if (canEdit) {
                                    field.onChange(e.target.checked);
                                    if (onToggle) {
                                        onToggle(e.target.checked);
                                    }
                                }
                            }}
                            checked={field.value}
                            isTouched={isDirty}
                        />
                    }
                    label={isDirty ? `${label} *` : label}
                    />
                </>
            )}
        />
    );
};