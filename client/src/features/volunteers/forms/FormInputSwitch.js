import { Controller } from "react-hook-form";
import { FormControlLabel, Switch } from "@mui/material";
export const FormInputSwitch = ({ name, control, label, isEditing, onToggle }) => {
    return (
        <Controller
            name={name}
            control={control} // control from useForm()
            defaultValue={false}
            render={({ field,
                fieldState: { error },
                formState, }) => (
                <>
                    <FormControlLabel control={
                        <Switch
                            onChange={(e) => {
                                if (isEditing) {
                                    field.onChange(e.target.checked);
                                    if (onToggle) {
                                        onToggle(e.target.checked);
                                    }
                                }
                            }}
                            checked={field.value}
                        />
                    }
                    label={label}
                    />
                </>
            )}
        />
    );
};