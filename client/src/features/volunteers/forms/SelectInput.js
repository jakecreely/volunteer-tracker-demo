import { Controller } from "react-hook-form";
import { Box, FormControl, InputLabel, Select } from "@mui/material";
import { MenuItem } from "../../dashboard/components/MenuItem";
export const SelectInput = ({ id, name, control, label, disabled, readOnly, children }) => {
    return (
        <FormControl fullWidth>
            <InputLabel>{label}</InputLabel>
            <Controller
                name={name}
                control={control} // control from useForm()
                render={({ field,
                    fieldState: { error },
                    formState, }) => (
                    <Select required
                        id={id}
                        value={field.value}
                        label={label}
                        size="small"
                        disabled={disabled}
                        displayEmpty
                        renderValue={(selected) => {
                            if (selected.length === 0) {
                                return <em>No Roles Selected</em>;
                            }
                            return (
                                selected?.map((option) => option.name).join(", ") ||
                                "No Roles Selected"
                              );
                        }}
                    >
                        {
                            children
                        }
                    </Select>
                )}
            />
        </FormControl>
    );
};