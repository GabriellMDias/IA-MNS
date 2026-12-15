import { useId, useRef, useState } from "react";
import { Button } from "../../components.js";

export function DeleteEquipment() {
  const [removed, setRemoved] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  return (
    <div className="recipe">
      <div className="recipe-row">
        <strong>EQ-101 · Field recorder</strong>
        <Button
          onClick={() => {
            if (removed) setRemoved(false);
            else dialog.current?.showModal();
          }}
        >
          {removed ? "Restore sample" : "Delete equipment"}
        </Button>
      </div>
      <p role="status">
        {removed
          ? "Field recorder deleted from this preview."
          : "Available in the studio."}
      </p>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <strong id={titleId}>Delete Field recorder?</strong>
        <p id={descriptionId}>This removes EQ-101 from the sample inventory.</p>
        <div className="recipe-row">
          <Button onClick={() => dialog.current?.close()}>
            Keep equipment
          </Button>
          <Button
            className="recipe-danger"
            onClick={() => {
              dialog.current?.close();
              setRemoved(true);
            }}
          >
            Delete Field recorder
          </Button>
        </div>
      </dialog>
    </div>
  );
}
