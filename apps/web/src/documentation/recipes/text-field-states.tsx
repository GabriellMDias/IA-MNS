import { useState } from "react";
import { TextField } from "../../components.js";

export function TextFieldStates() {
  const [required, setRequired] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [showError, setShowError] = useState(true);
  return (
    <div className="recipe">
      <fieldset className="recipe-controls">
        <legend>Field states</legend>
        <label>
          <input
            type="checkbox"
            checked={required}
            onChange={(event) => setRequired(event.target.checked)}
          />
          Require name
        </label>
        <label>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(event) => setDisabled(event.target.checked)}
          />
          Disable name
        </label>
        <label>
          <input
            type="checkbox"
            checked={showError}
            onChange={(event) => setShowError(event.target.checked)}
          />
          Show email error
        </label>
      </fieldset>
      <TextField
        label="Example name"
        hint="Only used inside this preview."
        required={required && !disabled}
        disabled={disabled}
        autoComplete="off"
      />
      <TextField
        label="Example email"
        type="email"
        error={showError ? "Enter an email address." : undefined}
        autoComplete="off"
      />
      <TextField
        label="Disabled example"
        disabled
        defaultValue="Synthetic value"
      />
    </div>
  );
}
