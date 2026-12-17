import { useEffect, useState } from "react";
import { Button } from "../../components.js";

export function InventoryRefresh() {
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(1);

  // Simulate latency locally and release the timer when leaving the preview.
  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => {
      setRevision((previous) => previous + 1);
      setPending(false);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [pending]);

  return (
    <div className="recipe">
      <div className="recipe-row">
        <Button
          variant="primary"
          loading={pending}
          onClick={() => setPending(true)}
        >
          {pending ? "Refreshing…" : "Refresh inventory"}
        </Button>
        <span role="status">
          {pending ? "Updating availability…" : `Inventory version ${revision}`}
        </span>
      </div>
      <ul aria-busy={pending}>
        <li>
          Field recorder <span className="recipe-note">Available</span>
        </li>
        <li>
          Studio lights{" "}
          <span className="recipe-note">
            {revision % 2 ? "On loan" : "Available"}
          </span>
        </li>
      </ul>
    </div>
  );
}
