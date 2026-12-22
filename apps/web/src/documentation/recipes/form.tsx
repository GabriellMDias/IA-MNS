import { useRef, useState } from "react";
import { Button, ErrorNotice, TextField } from "../../components.js";
import { ApiFailure } from "../../api-client.js";

export function EquipmentForm() {
  const nameField = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [names, setNames] = useState(["Field recorder"]);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState("");
  const normalized = name.trim();
  const invalid = normalized.length < 3;
  const duplicate = names.some(
    (item) => item.toLowerCase() === normalized.toLowerCase(),
  );

  return (
    <form
      className="recipe"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (invalid || duplicate) {
          setSubmitted(true);
          nameField.current?.focus();
          return;
        }
        setNames([...names, normalized]);
        setSaved(normalized);
        setName("");
        setSubmitted(false);
        nameField.current?.focus();
      }}
    >
      <TextField
        ref={nameField}
        label="Equipment name"
        required
        maxLength={80}
        autoComplete="off"
        hint="Use at least three characters. Try Field recorder to see a conflict."
        error={
          submitted && invalid ? "Enter at least three characters." : undefined
        }
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setSubmitted(false);
          setSaved("");
        }}
      />
      {submitted && duplicate && (
        <ErrorNotice
          error={
            new ApiFailure(
              409,
              "EQUIPMENT_EXISTS",
              "sample",
              "This item already exists. Choose another name.",
            )
          }
        />
      )}
      <div className="recipe-row">
        <Button type="submit" variant="primary">
          Add equipment
        </Button>
        <span role="status">
          {submitted && invalid && "Check the equipment name."}
          {saved && `Added ${saved} to this preview.`}
        </span>
      </div>
    </form>
  );
}
