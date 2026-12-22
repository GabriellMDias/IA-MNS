import { useState } from "react";
import { Button } from "../../components.js";

export function EmptyInventory() {
  const [items, setItems] = useState<string[]>([]);
  return (
    <div className="recipe">
      <div role="status">
        {items.length ? (
          <ul>
            {items.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        ) : (
          <>
            <strong>No equipment yet</strong>
            <p>Add a sample item to explore the inventory.</p>
          </>
        )}
      </div>
      <div>
        <Button
          variant={items.length ? "secondary" : "primary"}
          onClick={() => setItems(items.length ? [] : ["Field recorder"])}
        >
          {items.length ? "Clear sample" : "Add sample item"}
        </Button>
      </div>
    </div>
  );
}
