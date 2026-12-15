# Web Component Reference

<!-- Generated from owned components.docs.json files and verified against named component exports. Do not edit. -->

[Component architecture](../../architecture/web-components.md) · [Living documentation](../../architecture/living-documentation.md)

## AccessTokenForm

Connects this reference workflow using a caller-supplied bearer token or optional local synthetic identity.

Category: Forms. Scope: feature-specific. Owner: Approval Request workflow.

Source: [apps/web/src/approval-requests/access-token-form.tsx](../../../apps/web/src/approval-requests/access-token-form.tsx) (export `AccessTokenForm`). Metadata: [apps/web/src/approval-requests/components.docs.json](../../../apps/web/src/approval-requests/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `onConnect` | `(token: string) => void` | Receives a token in memory after an explicit connection; never persist or log it. | Yes | — |
| `showLocalIdentity` | `boolean` | Shows optional synthetic development identities when available. | No | true |

### States

- Manual entry
- Required field
- Optional local synthetic identity
- Connecting
- Connection error

Accessibility: Provides a labeled required password field and a native submit action. Errors remain visible; connections and synthetic identity requests require explicit user actions.

Usage: Keep credential handling inside this feature. Reuse Button and TextField for shared presentation; this form is not a general login, session or refresh component.

Avoid: Use a regular form for public data entry. Never reuse this workflow to persist credentials.

Responsive behavior: Keep the label, field and submit action together, with space for a wrapped connection error.

### Product usage

- [apps/web/src/approval-requests/routes.tsx](../../../apps/web/src/approval-requests/routes.tsx)

### Examples

- **Feature-owned connection form** (`access-token-form-usage`): Source example only; the catalog never connects credentials or calls an identity service.

```tsx
import { AccessTokenForm } from "./access-token-form.js";

export function ConnectionExample() {
  return <AccessTokenForm showLocalIdentity={false} onConnect={() => {}} />;
}
```


## Button

A native action button with explicit variants and safe pending behavior.

Category: Actions. Scope: shared. Owner: Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `Button`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | Visible action name or content with an equivalent accessible name. | Yes | — |
| `type` | `button \| submit \| reset` | Native form behavior; the safe default does not submit a form. | No | button |
| `variant` | `primary \| secondary` | Semantic action emphasis, styled through product-owned tokens. | No | secondary |
| `pending` | `boolean` | Disables activation and exposes aria-busy while the caller owns pending work. | No | false |
| `…buttonProps` | `ComponentPropsWithRef<"button">` | Native props such as disabled, onClick, className, ref and ARIA attributes are forwarded. | See type | — |

### States

- Default and primary
- Hover and keyboard focus
- Disabled
- Pending
- Product token override

Accessibility: Uses a native button and visible focus. Pending disables activation and sets aria-busy; preserve meaningful button text while work is pending.

Usage: Use for actions. Use a link for navigation. Keep a visible accessible name; choose type=submit explicitly inside forms. Native button props and refs are forwarded.

Avoid: Avoid a second primary action in the same group. Give separate actions distinct labels, such as Save changes and Discard changes.

Responsive behavior: Let actions wrap or stack on a narrow screen. Keep keyboard order aligned with the visual order and preserve each label while pending.

### Product usage

- [apps/web/src/approval-requests/access-token-form.tsx](../../../apps/web/src/approval-requests/access-token-form.tsx)
- [apps/web/src/approval-requests/pages.tsx](../../../apps/web/src/approval-requests/pages.tsx)
- [apps/web/src/components.tsx](../../../apps/web/src/components.tsx)

### Examples

- **Action states and product styling** (`button-states`): Change the main action's variant and availability. Compare it with fixed states and a scoped token override.

[Example source](../../../apps/web/src/documentation/recipes/button-states.tsx)

```tsx
import { useState } from "react";
import { Button } from "../../components.js";

export function ButtonStates() {
  const [primary, setPrimary] = useState(true);
  const [pending, setPending] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [message, setMessage] = useState("");

  function save() {
    setMessage("Demonstration action selected and no request was made.");
  }

  return (
    <div className="recipe">
      <fieldset className="recipe-controls">
        <legend>Save action</legend>
        <label>
          <input
            type="checkbox"
            checked={primary}
            onChange={(event) => setPrimary(event.target.checked)}
          />
          Primary
        </label>
        <label>
          <input
            type="checkbox"
            checked={pending}
            onChange={(event) => setPending(event.target.checked)}
          />
          Pending
        </label>
        <label>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(event) => setDisabled(event.target.checked)}
          />
          Disabled
        </label>
      </fieldset>
      <div className="recipe-row">
        <Button
          variant={primary ? "primary" : "secondary"}
          pending={pending}
          disabled={disabled}
          onClick={save}
        >
          {pending ? "Saving…" : "Save example"}
        </Button>
        <Button disabled>Disabled action</Button>
        <Button pending>Saving example…</Button>
      </div>
      <div className="recipe-token-override">
        <Button variant="primary" onClick={save}>
          Product token override
        </Button>
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
```


## TextField

A labeled native input with linked hints and validation messages.

Category: Inputs. Scope: composed. Owner: Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `TextField`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `type` | `'text' \| 'email' \| 'password' \| 'search' \| 'tel' \| 'url' \| 'number' \| 'date' \| 'time' \| 'datetime-local' \| 'month' \| 'week'` | Supports text, email, password, search, tel, url, number and native date/time inputs. Use separate native controls for checkbox, radio, file, range or other selection behavior. | No | text |
| `label` | `string` | Persistent accessible label; a placeholder cannot replace it. | Yes | — |
| `id` | `string` | Optional DOM id; a stable useId value is generated when absent. | No | Generated with useId |
| `hint` | `string` | Optional help linked to the input through aria-describedby. | No | — |
| `error` | `string` | Caller-owned validation message linked to the input; also marks it invalid. | No | — |
| `…inputProps` | `ComponentPropsWithRef<"input">` | Native value/defaultValue, onChange, type, required, disabled, className, ref and ARIA props are forwarded. Existing aria-describedby references are retained. | See type | — |

### States

- Empty and populated
- Hint
- Validation error
- Required
- Disabled
- Keyboard focus

Accessibility: Associates label and input through a stable id; links hint and error descriptions and sets aria-invalid for errors. Native required, disabled, ref and keyboard behavior are preserved. The feature owns dynamic error summaries or announcements.

Usage: Use for a single native input with a persistent label. The caller owns value, validation and submission. Keep domain-specific validation and credentials in the feature; use other native controls for multiline text or selection.

Avoid: Use a textarea for notes and a select or radio group for fixed choices. Keep instructions visible after the user starts typing.

Responsive behavior: Let the field fill its container. Stack related fields before labels or errors become cramped and allow long messages to wrap.

### Product usage

- [apps/web/src/approval-requests/access-token-form.tsx](../../../apps/web/src/approval-requests/access-token-form.tsx)
- [apps/web/src/approval-requests/pages.tsx](../../../apps/web/src/approval-requests/pages.tsx)

### Examples

- **Labeled input and validation** (`text-field-states`): Type a sample name and try the required, disabled and validation states.

[Example source](../../../apps/web/src/documentation/recipes/text-field-states.tsx)

```tsx
import { useState } from "react";
import { TextField } from "../../components.js";

export function TextFieldStates() {
  const [required, setRequired] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [showError, setShowError] = useState(true);
  return (
    <div className="recipe">
      <fieldset className="recipe-controls">
        <legend>Field states</legend>
        <label>
          <input
            type="checkbox"
            checked={required}
            onChange={(event) => setRequired(event.target.checked)}
          />
          Require name
        </label>
        <label>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(event) => setDisabled(event.target.checked)}
          />
          Disable name
        </label>
        <label>
          <input
            type="checkbox"
            checked={showError}
            onChange={(event) => setShowError(event.target.checked)}
          />
          Show email error
        </label>
      </fieldset>
      <TextField
        label="Example name"
        hint="Only used inside this preview."
        required={required && !disabled}
        disabled={disabled}
        autoComplete="off"
      />
      <TextField
        label="Example email"
        type="email"
        error={showError ? "Enter an email address." : undefined}
        autoComplete="off"
      />
      <TextField
        label="Disabled example"
        disabled
        defaultValue="Synthetic value"
      />
    </div>
  );
}
```


## ErrorNotice

Displays a public API failure message and an optional reload action.

Category: Feedback. Scope: composed. Owner: Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `ErrorNotice`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `error` | `unknown` | Mapped through the shared public failure-message boundary. | Yes | — |
| `operation` | `read \| create \| write` | Selects the failure wording. Failed or lost writes are reported as unknown outcomes. | No | read |
| `messages` | `Readonly<Record<string, string>>` | Module-specific wording for its own stable error codes. | No | — |
| `onReload` | `() => void` | Recovery action when current data can be refreshed. | No | — |
| `reloadLabel` | `string` | Accessible name of the reload action. | No | Reload |

### States

- Failure message
- Failure message with reload action

Accessibility: Uses role=alert so the failure is announced; the optional reload control is a native button.

Usage: Pass the original error to preserve stable-code mapping. Offer reload only when the current data can be refreshed, and never imply that an unknown write outcome failed.

Avoid: Place correctable input errors beside their fields. Never offer an automatic retry when the result of a write is unknown.

Responsive behavior: Allow the message to wrap and keep recovery controls below it. Check long messages and enlarged text without clipping.

### Product usage

- [apps/web/src/approval-requests/pages.tsx](../../../apps/web/src/approval-requests/pages.tsx)

### Examples

- **Unavailable service with reload** (`unavailable-reload`): Compare a failed read and an uncertain write using the same synthetic SERVICE_UNAVAILABLE response.

[Example source](../../../apps/web/src/documentation/recipes/unavailable-reload.tsx)

```tsx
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
```
