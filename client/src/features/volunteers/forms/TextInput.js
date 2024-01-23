import { Controller } from "react-hook-form";
import TextField from "@mui/material/TextField";
export const TextInput = ({ name, control, label, disabled, readOnly, type }) => {
  return (
    <Controller
      name={name}
      control={control}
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
            readOnly: readOnly
          }}
          variant="outlined"
        />
      )}
    />
  );
};