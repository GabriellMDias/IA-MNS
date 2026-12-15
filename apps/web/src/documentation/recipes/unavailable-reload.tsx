import { useState } from "react";
import { ErrorNotice } from "../../components.js";
import { ApiFailure } from "../../api-client.js";

const unavailable = new ApiFailure(
  503,
  "SERVICE_UNAVAILABLE",
  "example",
  "The service is unavailable.",
);

export function UnavailableReload() {
  const [write, setWrite] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <div className="recipe">
      <label className="recipe-row">
        <input
          type="checkbox"
          checked={write}
          onChange={(event) => {
            setWrite(event.target.checked);
            setMessage("");
          }}
        />
        Show an uncertain update
      </label>
      <ErrorNotice
        error={unavailable}
        operation={write ? "write" : "read"}
        onReload={
          write
            ? undefined
            : () =>
                setMessage(
                  "Demonstration reload selected. No request was made.",
                )
        }
      />
      <p role="status">{message}</p>
    </div>
  );
}
