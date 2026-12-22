import { useState } from "react";
import { DocLink } from "./navigation.js";

export const designSections = [
  ["design-system", "Foundations"],
  ["design-system/directions", "Visual directions"],
  ["components", "Components"],
  ["design-system/patterns", "Patterns"],
  ["design-system/guidelines", "Guidelines"],
] as const;

export function DesignNavigation({ current }: { current: string }) {
  return (
    <nav aria-label="Design system" className="ds-nav">
      {designSections.map(([id, title]) => (
        <DocLink
          key={id}
          id={id}
          current={
            id === current ||
            (id === "design-system/patterns" && current.startsWith(id + "/"))
          }
        >
          {title}
        </DocLink>
      ))}
    </nav>
  );
}

export function SourceExample({
  code,
  source,
}: {
  code: string;
  source?: string;
}) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback("Copied");
    } catch {
      setFeedback("Select the code below to copy it manually.");
    }
  }
  return (
    <div className="ds-source">
      <div>
        <strong>TypeScript</strong>
        {feedback && <span role="status">{feedback}</span>}
        <button type="button" onClick={() => void copy()}>
          Copy code
        </button>
      </div>
      <pre tabIndex={0} aria-label="Example source" role="region">
        <code>{code}</code>
      </pre>
      {source && (
        <p className="docs-muted">
          Source <code>{source}</code>. Adjust relative imports for your
          destination. Adapt any <code>recipe-*</code> styles from{" "}
          <code>documentation/patterns.css</code> in product CSS. Keep portal
          imports out of the product.
        </p>
      )}
    </div>
  );
}
