import { useState } from "react";
import { Button, TextField } from "../../components.js";

const equipment = [
  { code: "EQ-101", name: "Field recorder", location: "Studio" },
  { code: "EQ-102", name: "Studio lights", location: "Workshop" },
  { code: "EQ-103", name: "Studio tripod", location: "Studio" },
  { code: "EQ-104", name: "Portable projector", location: "Office" },
];
const pageSize = 2;

export function EquipmentTable() {
  const [page, setPage] = useState(0);
  const [location, setLocation] = useState("");
  const [ascending, setAscending] = useState(true);
  const filtered = equipment
    .filter((item) =>
      item.location.toLowerCase().includes(location.toLowerCase().trim()),
    )
    .sort((a, b) =>
      ascending
        ? a.name.localeCompare(b.name, "en")
        : b.name.localeCompare(a.name, "en"),
    );
  const start = page * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  return (
    <div className="recipe">
      <TextField
        label="Filter by location"
        type="search"
        value={location}
        onChange={(event) => {
          setLocation(event.target.value);
          setPage(0);
        }}
      />
      <div
        className="recipe-scroll"
        role="region"
        aria-label="Equipment table"
        tabIndex={0}
      >
        <table>
          <caption>Equipment by location</caption>
          <thead>
            <tr>
              <th
                scope="col"
                aria-sort={ascending ? "ascending" : "descending"}
              >
                <Button
                  aria-label="Sort by equipment name"
                  onClick={() => {
                    setAscending(!ascending);
                    setPage(0);
                  }}
                >
                  Equipment {ascending ? "↑" : "↓"}
                </Button>
              </th>
              <th scope="col">Asset code</th>
              <th scope="col">Location</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.code}>
                <th scope="row">{item.name}</th>
                <td>{item.code}</td>
                <td>{item.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="recipe-row">
        <Button disabled={!page} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <span role="status">
          {rows.length
            ? `${start + 1}–${start + rows.length} of ${filtered.length}`
            : "No matching locations"}
        </span>
        <Button
          disabled={start + pageSize >= filtered.length}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
