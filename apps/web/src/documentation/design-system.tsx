import { useEffect, useRef, useState } from "react";
import { Button } from "../components.js";
import { byId } from "./catalog-data.js";
import { DocLink } from "./navigation.js";
import {
  DesignNavigation,
  designSections,
  SourceExample,
} from "./design-navigation.js";
import { patterns } from "./patterns.js";
import "./design-system.css";

const base = "design-system";
const patternRoot = base + "/patterns";
const patternSources = import.meta.glob<string>("./recipes/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw",
});
function patternFor(id: string) {
  return patterns.find((item) => id === patternRoot + "/" + item.id);
}

export function designTitle(id: string) {
  if (id === base) return "Design system";
  if (!id.startsWith(base + "/")) return undefined;
  return (
    designSections.find(([path]) => path === id)?.[1] ?? patternFor(id)?.title
  );
}

function ProductGuide() {
  const guide = "repository/docs/project/design/README";
  return byId.has(guide) ? (
    <DocLink id={guide}>Review this product’s design record</DocLink>
  ) : (
    <DocLink id="repository/docs/design-system">
      Read the design workflow
    </DocLink>
  );
}

const directions = [
  [
    "current",
    "Current theme",
    "Actual product variables. Check the rhythm of rows, the primary action and the reading hierarchy.",
  ],
  [
    "compact",
    "Compact",
    "For frequent scanning and comparison. Smaller gaps keep related values close.",
  ],
  [
    "editorial",
    "Editorial",
    "For occasional review. A prominent title and generous spacing give each item more attention.",
  ],
  [
    "contrast",
    "High contrast",
    "For quick recognition. Strong color separation and explicit labels distinguish actions.",
  ],
] as const;

function Directions() {
  const [selected, select] = useState<(typeof directions)[number]>(
    directions[0],
  );
  const [expanded, expand] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const items = [
    ["Studio camera", "Studio A", "Ready"],
    ["Tripod", "Studio B", "In use"],
    ["Field recorder", "Studio A", "Ready"],
  ];
  return (
    <>
      <p className="docs-lead">
        Compare three approaches on the same inventory. These samples are local
        and temporary. Prototype the real task with its audience before choosing
        a direction.
      </p>
      <div className="ds-actions" role="group" aria-label="Visual direction">
        {directions.map((item) => (
          <button
            type="button"
            key={item[0]}
            aria-pressed={selected === item}
            onClick={() => select(item)}
          >
            {item[1]}
          </button>
        ))}
      </div>
      <p>{selected[2]}</p>
      <label className="ds-narrow">
        <input
          type="checkbox"
          checked={narrow}
          onChange={(event) => setNarrow(event.target.checked)}
        />{" "}
        Narrow preview
      </label>
      <div
        className={"ds-screen product-theme ds-" + selected[0]}
        data-width={narrow ? "narrow" : "full"}
        aria-label="Inventory preview"
        role="region"
      >
        <div className="ds-screen-top">
          <div>
            <span>West studio</span>
            <h2>Equipment</h2>
          </div>
          <Button
            variant="primary"
            aria-pressed={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? "Show all" : "Ready only"}
          </Button>
        </div>
        <ul>
          {items
            .filter((item) => !expanded || item[2] === "Ready")
            .map(([name, place, state]) => (
              <li key={name}>
                <strong>{name}</strong>
                <span>{place}</span>
                <span>{state}</span>
              </li>
            ))}
        </ul>
      </div>
      <p>
        <ProductGuide />. Record the choice, reviewer and date in the project.
        Selecting a preview leaves project files untouched.
      </p>
    </>
  );
}

function Foundations() {
  const sample = useRef<HTMLDivElement>(null);
  const [tokens, setTokens] = useState<[string, string][]>([]);
  useEffect(() => {
    const target = sample.current;
    if (!target) return;
    function measure() {
      if (!target) return;
      const styles = getComputedStyle(target);
      setTokens(
        Array.from(styles)
          .filter((name) => name.startsWith("--ui-"))
          .sort()
          .map((name) => [name, styles.getPropertyValue(name).trim()]),
      );
    }
    measure();
    window.addEventListener("resize", measure);
    const observer = new MutationObserver(measure);
    observer.observe(document.documentElement, {
      attributeFilter: ["data-theme"],
    });
    return () => {
      window.removeEventListener("resize", measure);
      observer.disconnect();
    };
  }, []);
  const colors = tokens.filter(([name]) => name.startsWith("--ui-color-"));
  return (
    <>
      <p className="docs-lead">
        Start with the product theme, inspect available components or try a
        complete interaction. <ProductGuide />.
      </p>
      <div ref={sample} className="ds-foundations product-theme">
        <div>
          <span>Type specimen · Aa 0123</span>
          <strong>Equipment inventory</strong>
          <span>Three items across two studios</span>
        </div>
        <Button variant="primary" disabled>
          Save changes
        </Button>
      </div>
      <h2>Colors</h2>
      <p>
        Values below come from the active <code>.product-theme</code> in{" "}
        <code>src/design/tokens.css</code>. Inspect the full variable names
        before using them.
      </p>
      <ul className="ds-palette">
        {colors.map(([name, value]) => (
          <li key={name}>
            <span
              aria-hidden="true"
              style={{ backgroundColor: "var(" + name + ")" }}
              className="product-theme"
            />
            <code>{name}</code>
            <strong>{value}</strong>
          </li>
        ))}
      </ul>
      <h2>Typography, spacing and shape</h2>
      <dl className="ds-tokens">
        {tokens
          .filter(([name]) => !name.startsWith("--ui-color-"))
          .map(([name, value]) => (
            <div key={name}>
              <dt>
                <code>{name}</code>
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      <h2>Icons and layout</h2>
      <p>
        Use the icon family and responsive rules selected for this product. Give
        icon-only actions accessible names and hide decorative icons from
        assistive technology. Keep actions reachable as content wraps.
      </p>
      <DocLink id="design-system/directions">
        Compare a wide and a narrow layout →
      </DocLink>
    </>
  );
}

function PatternGallery({ id }: { id: string }) {
  const active = patternFor(id) ?? patterns[0];
  const Preview = active.render;
  const code =
    patternSources[active.source.replace("apps/web/src/documentation/", "./")];
  return (
    <>
      <p className="docs-lead">
        Try these local equipment examples with synthetic data. Each example
        resets when you leave the page.
      </p>
      <nav aria-label="Interaction patterns" className="ds-patterns">
        {patterns.map((item) => (
          <DocLink
            key={item.id}
            id={patternRoot + "/" + item.id}
            current={active === item}
          >
            {item.title}
          </DocLink>
        ))}
      </nav>
      <h2>{id === patternRoot ? active.title : "Example"}</h2>
      <p>{active.description}</p>
      <div className="docs-preview product-theme">
        <Preview />
      </div>
      {code ? (
        <SourceExample source={active.source} code={code.trimEnd()} />
      ) : (
        <p role="alert">Example source unavailable.</p>
      )}
    </>
  );
}

function Guidelines() {
  return (
    <>
      <p className="docs-lead">
        Use the same review steps whether working alone or with an assistant.
      </p>
      <h2>Choose an existing control</h2>
      <p>
        Search <DocLink id="components">Components</DocLink> by responsibility.
        Check ownership, keyboard behavior, props and existing usage before
        extending a component. Compare{" "}
        <DocLink id={patternRoot}>complete patterns</DocLink> for common flows.
      </p>
      <h2>Write for the person using it</h2>
      <p>
        Name actions with a verb and object. Keep labels visible, explain errors
        next to the field and provide a recovery action. Use synthetic content
        in examples.
      </p>
      <h2>Check accessibility</h2>
      <p>
        Test focus order and recovery, keyboard input, contrast, zoom, small
        screens and long labels. Verify loading, failure and empty states with
        the product theme.
      </p>
      <h2>Contribute</h2>
      <p>
        <ProductGuide />. Follow the{" "}
        <DocLink id="repository/docs/design-system">
          component walkthrough
        </DocLink>{" "}
        and{" "}
        <DocLink id="repository/docs/architecture/web-components">
          ownership rules
        </DocLink>
        . Run <code>pnpm ui:usage</code> before adding a component and{" "}
        <code>pnpm ui:check</code> after documenting it.
      </p>
    </>
  );
}

export function DesignSystem({ id }: { id: string }) {
  return (
    <>
      <DesignNavigation current={id} />
      {id === base ? (
        <Foundations />
      ) : id === base + "/directions" ? (
        <Directions />
      ) : id === base + "/guidelines" ? (
        <Guidelines />
      ) : (
        <PatternGallery id={id} />
      )}
    </>
  );
}
