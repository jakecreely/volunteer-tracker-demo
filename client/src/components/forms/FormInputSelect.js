import { Controller } from "react-hook-form";
import { FormControl, FormHelperText, InputLabel, Select } from "@mui/material";
export const FormInputSelect = ({ id, name, control, label, disabled, readOnly, children, handleValue }) => {
    const labelId = `${id}-label`;

    return (
        // Add error for FormControl based on error state in field
        <FormControl fullWidth>
            <Controller
                name={name}
                control={control} // control from useForm()
                render={({ field: { onChange, value },
                    fieldState: { error, isDirty },
                    formState, }) => (
                    <>
                        <InputLabel id={labelId} size="small">{isDirty ? `${label} * ` : label}</InputLabel>
                        <Select
                            id={id}
                            labelId={labelId}
                            label={isDirty ? `${label} * ` : label}
                            size="small"
                            disabled={disabled}
                            displayEmpty
                            multiple
                            value={value}
                            onChange={(e) => {
                                if (handleValue) {
                                    handleValue(value); // previous value
                                }
                                onChange(e.target.value);
                            }}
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