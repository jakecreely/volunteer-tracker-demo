import { Controller } from "react-hook-form";
import TextField from "@mui/material/TextField";

export const FormInputText = ({ name, control, label, disabled, readOnly, type, InputProps, required }) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={""}
      render={({
        field: { onChange, value },
        fieldState: { error },
        formState,
      }) => (
        <TextField
          helperText={error ? error.message : null}
          size="small"
          type={type}
          error={!!error}
          onChange={onChange}
          value={value}
          fullWidth
          label={label}
          disabled={disabled}
          InputProps={{
            readOnly: readOnly,
            ...InputProps
          }}
          InputLabelProps={
            type === "date" ? {
              shrink: true,
            } : null
          }
          variant="outlined"
        />
      )}
    />
  );
};