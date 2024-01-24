import { Controller } from "react-hook-form";
import { FormControl, FormHelperText, InputLabel, Select } from "@mui/material";
export const FormInputSelect = ({ id, name, control, label, disabled, readOnly, children }) => {
    const labelId = `${id}-label`;

    return (
        // Add error for FormControl based on error state in field
        <FormControl fullWidth> 
            <InputLabel id={labelId} size="small">{label}</InputLabel>
            <Controller
                name={name}
                control={control} // control from useForm()
                render={({ field,
                    fieldState: { error },
                    formState, }) => (
                    <>
                    <Select
                        {...field}
                        id={id}
                        labelId={labelId}
                        label={label}
                        size="small"
                        disabled={disabled}
                        displayEmpty
                        multiple
                        inputProps={{
                            readOnly: readOnly,
                        }}
                    >
                        {
                            children
                        }
                    </Select>
                    <FormHelperText>{error ? error.message : null}</FormHelperText>
                    </>
                )}
            />
        </FormControl>
    );
};