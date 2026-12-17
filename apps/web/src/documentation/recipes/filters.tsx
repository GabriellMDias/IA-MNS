import { useState } from "react";
import { Button, TextField } from "../../components.js";

const inventory = [
  { name: "Field recorder", available: true },
  { name: "Studio lights", available: false },
  { name: "Studio tripod", available: true },
];

export function EquipmentFilters() {
  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const results = inventory.filter(
    (item) =>
      (!availableOnly || item.available) &&
      item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="recipe">
      <TextField
        label="Search equipment"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="recipe-row">
        <label>
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(event) => setAvailableOnly(event.target.checked)}
          />
          Available only
        </label>
        <Button
          onClick={() => {
            setQuery("");
            setAvailableOnly(false);
          }}
        >
          Clear filters
        </Button>
      </div>
      <p role="status">
        {results.length} of {inventory.length} items
      </p>
      {results.length ? (
        <ul>
          {results.map((item) => (
            <li key={item.name}>
              <span>{item.name}</span>
              <span className="recipe-note">
                {item.available ? "Available" : "On loan"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p>Try another name or clear the filters.</p>
      )}
    </div>
  );
}
