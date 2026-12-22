import { useState } from "react";
import { Button } from "../../components.js";

export function ButtonStates() {
  const [primary, setPrimary] = useState(true);
  const [pending, setPending] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [message, setMessage] = useState("");

  function save() {
    setMessage("Demonstration action selected and no request was made.");
  }

  return (
    <div className="recipe">
      <fieldset className="recipe-controls">
        <legend>Save action</legend>
        <label>
          <input
            type="checkbox"
            checked={primary}
            onChange={(event) => setPrimary(event.target.checked)}
          />
          Primary
        </label>
        <label>
          <input
            type="checkbox"
            checked={pending}
            onChange={(event) => setPending(event.target.checked)}
          />
          Pending
        </label>
        <label>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(event) => setDisabled(event.target.checked)}
          />
          Disabled
        </label>
      </fieldset>
      <div className="recipe-row">
        <Button
          variant={primary ? "primary" : "secondary"}
          loading={pending}
          disabled={disabled}
          onClick={save}
        >
          {pending ? "Saving…" : "Save example"}
        </Button>
        <Button disabled>Disabled action</Button>
        <Button loading>Saving example…</Button>
      </div>
      <div className="recipe-token-override">
        <Button variant="primary" onClick={save}>
          Product token override
        </Button>
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
