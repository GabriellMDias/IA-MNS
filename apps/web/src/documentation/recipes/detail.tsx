import { useState } from "react";

const inventory = [
  {
    code: "EQ-101",
    name: "Field recorder",
    location: "Studio",
    status: "Available",
    note: "Store with two charged batteries.",
  },
  {
    code: "EQ-102",
    name: "Studio lights",
    location: "Workshop",
    status: "On loan",
    note: "The case includes two stands.",
  },
];

export function EquipmentDetail() {
  const [selected, setSelected] = useState(inventory[0].code);
  const item = inventory.find((entry) => entry.code === selected)!;
  return (
    <div className="recipe">
      <label className="recipe-row">
        Equipment
        <select
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        >
          {inventory.map((entry) => (
            <option key={entry.code} value={entry.code}>
              {entry.name}
            </option>
          ))}
        </select>
      </label>
      <dl aria-live="polite" aria-atomic="true">
        <div>
          <dt>Asset code</dt>
          <dd>{item.code}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{item.location}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{item.status}</dd>
        </div>
      </dl>
      <details key={item.code}>
        <summary>Handling notes</summary>
        <p>{item.note}</p>
      </details>
    </div>
  );
}
