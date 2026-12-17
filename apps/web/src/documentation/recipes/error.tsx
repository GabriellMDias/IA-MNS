import { useRef, useState } from "react";
import { ApiFailure } from "../../api-client.js";
import { Button, ErrorNotice } from "../../components.js";

const failure = new ApiFailure(
  503,
  "SERVICE_UNAVAILABLE",
  "sample",
  "The inventory is temporarily unavailable.",
);

export function InventoryRecovery() {
  const [failed, setFailed] = useState(true);
  const result = useRef<HTMLDivElement>(null);
  return (
    <div
      className="recipe"
      role="group"
      aria-label="Inventory results"
      tabIndex={-1}
      ref={result}
    >
      {failed ? (
        <ErrorNotice
          error={failure}
          reloadLabel="Try again"
          onReload={() => {
            setFailed(false);
            result.current?.focus();
          }}
        />
      ) : (
        <>
          <p role="status">Inventory restored. Field recorder is available.</p>
          <div>
            <Button
              onClick={() => {
                setFailed(true);
                result.current?.focus();
              }}
            >
              Simulate a failed read
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
