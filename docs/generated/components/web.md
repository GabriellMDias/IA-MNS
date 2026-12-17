# Web Component Reference

<!-- Generated from owned components.docs.json files and verified against named component exports. Do not edit. -->

[Component architecture](../../architecture/web-components.md) · [Living documentation](../../architecture/living-documentation.md)

## PageHeader

A page title and description with optional back navigation and primary actions.

Category: Layout. Scope: composed. Owner: IA-MNS Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `PageHeader`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `title` | `string` | Page heading rendered as an h1. | Yes | — |
| `description` | `string` | Supporting text below the heading. | No | — |
| `back` | `ReactNode` | Caller-owned navigation above the title. | No | — |
| `actions` | `ReactNode` | Caller-owned controls for page-level actions. | No | — |

### States

- Title and description
- Back navigation
- Primary action
- Stacked mobile layout

Accessibility: Provides the page's h1. The caller supplies real links and buttons with accessible names; actions stay in reading order when the layout stacks.

Usage: Use once below the application shell. Keep routing in the caller and provide Button controls for actions. Back navigation appears above the title.

Avoid: Keep page-level actions here. Use a SectionCard heading for nested groups.

Responsive behavior: Actions move below the title at widths of 480px or less.

### Product usage

- [apps/web/src/features/identity/account.tsx](../../../apps/web/src/features/identity/account.tsx)
- [apps/web/src/features/identity/admin.tsx](../../../apps/web/src/features/identity/admin.tsx)

### Examples

- **Settings page header** (`ui-page-header`): A synthetic page heading with a local demonstration action.

```tsx
<PageHeader title="Administração" description="Preferências da equipe." />
```


## SelectField

A themed native select with an associated label, help and validation messages.

Category: Inputs. Scope: composed. Owner: IA-MNS Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `SelectField`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `label` | `string` | Visible accessible name associated with the select. | Yes | — |
| `hint` | `string` | Help text linked to the field with aria-describedby. | No | — |
| `error` | `string` | Validation text linked to the invalid field. The owning form controls announcements. | No | — |
| `…selectProps` | `ComponentProps<"select">` | Includes options as children, value/defaultValue, disabled, id, handlers, ref and ARIA attributes. An omitted id is generated uniquely. | See type | — |

### States

- Selected option
- Disabled option or control
- Help text
- Invalid
- Keyboard focus

Accessibility: Retains native select keyboard behavior and disabled options. Label and help/error IDs are associated; caller-supplied aria-describedby is retained.

Usage: Use for a bounded choice. Supply native options and preserve server-owned option restrictions. Match TextField's label/help conventions.

Avoid: Prefer text search when users cannot scan the available choices.

Responsive behavior: Keep the control within the available width. Keep choices short enough to read in the native selector.

### Product usage

- [apps/web/src/features/agent/materials.tsx](../../../apps/web/src/features/agent/materials.tsx)
- [apps/web/src/features/identity/parameters.tsx](../../../apps/web/src/features/identity/parameters.tsx)
- [apps/web/src/features/identity/security-policy.tsx](../../../apps/web/src/features/identity/security-policy.tsx)

### Examples

- **Native choice** (`ui-select-field`): Synthetic options and help; the selection is not saved or sent.

```tsx
<SelectField label="Duração"><option value="12">12 horas</option></SelectField>
```


## Button

A themed native button with consistent action hierarchy and pending feedback.

Category: Actions. Scope: shared. Owner: IA-MNS Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `Button`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `variant` | `primary \| secondary \| ghost \| danger` | Action emphasis; defaults to primary. Danger uses semantic error tokens. | No | primary |
| `loading` | `boolean` | Disables interaction, exposes aria-busy and adds a decorative spinner without replacing the accessible name. | No | false |
| `type` | `button \| submit \| reset` | Defaults to button. Forms must explicitly use submit. | No | button |
| `…buttonProps` | `ComponentProps<"button">` | Forwards native handlers, disabled state, ARIA attributes, ref and children. | See type | — |

### States

- Primary, secondary, ghost and danger
- Disabled
- Loading
- Keyboard focus

Accessibility: Native keyboard semantics, visible focus and a stable accessible name. Theme text and background colors change together to retain contrast; only borders transition. Loading disables repeated activation and sets aria-busy; reduced motion stops the spinner.

Usage: Use primary for a form's main action, secondary for alternatives, ghost for row actions and danger for consequential actions. Set loading from the actual pending operation.

Avoid: Avoid a second primary action in the same group. Give separate actions distinct labels, such as Save changes and Discard changes.

Responsive behavior: Let actions wrap or stack on a narrow screen. Keep keyboard order aligned with the visual order and preserve each label while pending.

### Product usage

- [apps/web/src/features/agent/materials.tsx](../../../apps/web/src/features/agent/materials.tsx)
- [apps/web/src/features/identity/account.tsx](../../../apps/web/src/features/identity/account.tsx)
- [apps/web/src/features/identity/admin.tsx](../../../apps/web/src/features/identity/admin.tsx)
- [apps/web/src/features/identity/groups.tsx](../../../apps/web/src/features/identity/groups.tsx)
- [apps/web/src/features/identity/parameters.tsx](../../../apps/web/src/features/identity/parameters.tsx)
- [apps/web/src/features/identity/permissions.tsx](../../../apps/web/src/features/identity/permissions.tsx)
- [apps/web/src/features/identity/security-policy.tsx](../../../apps/web/src/features/identity/security-policy.tsx)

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
          loading={pending}
          disabled={disabled}
          onClick={save}
        >
          {pending ? "Saving…" : "Save example"}
        </Button>
        <Button disabled>Disabled action</Button>
        <Button loading>Saving example…</Button>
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

- **Action hierarchy** (`ui-buttons`): Button variants and pending feedback; no request or account change.

```tsx
<Button loading>Salvar</Button>
<Button variant="danger">Encerrar</Button>
```


## TextField

A labeled text-like input with associated help and validation messages.

Category: Inputs. Scope: composed. Owner: IA-MNS Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `TextField`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `label` | `string` | Visible accessible name, associated with the native input. | Yes | — |
| `hint` | `string` | Help text linked to the field with aria-describedby. | No | — |
| `error` | `string` | Validation text linked to the invalid field. The owning form controls announcements. | No | — |
| `…inputProps` | `ComponentProps<"input">` | Includes type, value/defaultValue, autocomplete, required, id, handlers, ref and ARIA attributes. An omitted id is generated uniquely. | See type | — |

### States

- Empty or filled
- Help text
- Invalid
- Disabled
- Keyboard focus

Accessibility: Label and help/error IDs remain associated across renders. Caller-supplied aria-describedby is retained. Uses native input and validation semantics.

Usage: Use for text-like inputs, including password and one-time codes. Supply appropriate autocomplete and validation attributes. Keep credentials in temporary form state only.

Avoid: Use a textarea for notes and a select or radio group for fixed choices. Keep instructions visible after the user starts typing.

Responsive behavior: Let the field fill its container. Stack related fields before labels or errors become cramped and allow long messages to wrap.

### Product usage

- [apps/web/src/features/agent/materials.tsx](../../../apps/web/src/features/agent/materials.tsx)
- [apps/web/src/features/identity/account.tsx](../../../apps/web/src/features/identity/account.tsx)
- [apps/web/src/features/identity/admin.tsx](../../../apps/web/src/features/identity/admin.tsx)
- [apps/web/src/features/identity/groups.tsx](../../../apps/web/src/features/identity/groups.tsx)
- [apps/web/src/features/identity/parameters.tsx](../../../apps/web/src/features/identity/parameters.tsx)
- [apps/web/src/features/identity/permissions.tsx](../../../apps/web/src/features/identity/permissions.tsx)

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

- **Labels, help and errors** (`ui-text-fields`): Synthetic profile fields with no persistence or network request.

```tsx
<TextField label="Nome" hint="Como você aparece no IA-MNS." required />
```


## SectionCard

A named section with a consistent heading, optional description and decorative icon.

Category: Layout. Scope: composed. Owner: IA-MNS Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `SectionCard`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `title` | `string` | Level-two heading and accessible section name. | Yes | — |
| `description` | `string` | Supporting text below the heading. | No | — |
| `icon` | `ReactNode` | Decorative content hidden from assistive technology. | No | — |
| `…sectionProps` | `Omit<ComponentProps<"section">, "title">` | Includes children, className and native section attributes. The heading owns aria-labelledby. | See type | — |

### States

- Title only
- Description and content
- Decorative icon

Accessibility: Uses a semantic section named by a unique h2. Icons are decorative; the title must communicate meaning without them.

Usage: Group related settings below a page's h1. Parent layouts own grid placement; the card adapts to its available width.

Avoid: Use for a named group of related controls. Avoid wrapping every field in a card.

Responsive behavior: The inner spacing decreases on narrow screens. Check the contents against the available width.

### Product usage

- [apps/web/src/features/identity/account.tsx](../../../apps/web/src/features/identity/account.tsx)
- [apps/web/src/features/identity/admin.tsx](../../../apps/web/src/features/identity/admin.tsx)
- [apps/web/src/features/identity/groups.tsx](../../../apps/web/src/features/identity/groups.tsx)
- [apps/web/src/features/identity/parameters.tsx](../../../apps/web/src/features/identity/parameters.tsx)
- [apps/web/src/features/identity/security-policy.tsx](../../../apps/web/src/features/identity/security-policy.tsx)

### Examples

- **Settings section** (`ui-section-card`): A synthetic settings group demonstrating the shared surface and controls.

```tsx
import { SectionCard, TextField } from "./components.js";

export const example = <SectionCard title="Perfil"><TextField label="Nome" /></SectionCard>;
```


## StatusBadge

A compact textual label for a state or category.

Category: Data Display. Scope: shared. Owner: IA-MNS Web UI.

Source: [apps/web/src/components.tsx](../../../apps/web/src/components.tsx) (export `StatusBadge`). Metadata: [apps/web/src/components.docs.json](../../../apps/web/src/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | Visible text communicating the state or category. | Yes | — |
| `tone` | `neutral \| accent` | Defaults to neutral; accent emphasizes an enabled or current state without implying a global severity. | No | neutral |

### States

- Neutral
- Accent
- Light and dark themes

Accessibility: Meaning is conveyed by visible text, never color alone. This is static text, not a live region or an interactive control.

Usage: Use short text for enabled settings, current sessions and permission categories. Announce dynamic outcomes separately in the owning workflow.

Avoid: Use a button for an action and a live region for updates that require an announcement.

Responsive behavior: Use short labels that fit within a narrow row and let the surrounding layout wrap badges.

### Product usage

- [apps/web/src/features/agent/materials.tsx](../../../apps/web/src/features/agent/materials.tsx)
- [apps/web/src/features/identity/account.tsx](../../../apps/web/src/features/identity/account.tsx)
- [apps/web/src/features/identity/admin.tsx](../../../apps/web/src/features/identity/admin.tsx)
- [apps/web/src/features/identity/groups.tsx](../../../apps/web/src/features/identity/groups.tsx)
- [apps/web/src/features/identity/permissions.tsx](../../../apps/web/src/features/identity/permissions.tsx)

### Examples

- **State labels** (`ui-status-badges`): Synthetic neutral and accent states.

```tsx
<StatusBadge tone="accent">Esta sessão</StatusBadge>
```


## ErrorNotice

Displays a public API failure message and an optional reload action.

Category: Feedback. Scope: composed. Owner: IA-MNS Web UI.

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

No static product usage found.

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


## ConversationMaterials

Manages owned operational attachments and explicit presentation preferences within one conversation. The button includes the visible attachment count in its accessible name.

Category: Forms. Scope: feature-specific. Owner: agent.

Source: [apps/web/src/features/agent/materials.tsx](../../../apps/web/src/features/agent/materials.tsx) (export `ConversationMaterials`). Metadata: [apps/web/src/features/agent/components.docs.json](../../../apps/web/src/features/agent/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `token` | `string \| null` | In-memory credential supplied by the workspace, never retained in storage. | Yes | — |
| `conversationId` | `string` | Owned conversation; a new one is created before the first explicit save when absent. | No | — |
| `source` | `SalesSourceSelection` | ERP scope of new user-supplied material. | Yes | — |
| `attachments` | `Attachment[]` | Server metadata only; never inline attachment bodies. | Yes | — |
| `preferences` | `PresentationPreferences` | Explicitly saved language, detail and format; omitted values use automatic presentation. | No | — |
| `disabled` | `boolean` | Disables writes while access or conversation lifecycle prevents changes. | Yes | — |
| `onCreated` | `(id: string) => Promise<void>` | Navigates to a newly persisted conversation before material is saved. | Yes | — |

### States

- Closed composer trigger
- Compact add menu
- Floating attachment or preference view
- Empty
- Owned attachments
- Selected file awaiting purpose and explicit approval
- Client file-format or size feedback
- Saving
- Saved confirmation
- Validation or access failure

Accessibility: The labeled plus trigger exposes an expanded state and opens a named modeless native popover. Keyboard focus enters its options, Escape and outside clicks dismiss it, and explicit close restores trigger focus. Named sections, shared labeled controls, an explicit approval checkbox and live status/alert messages retain the material workflow.

Usage: Place the trigger inside the message composer. Its compact menu opens a file picker, existing attachment metadata or presentation settings. A viewport-bounded floating panel follows the composer without displacing the conversation; its portal sits outside the message form to prevent accidental submission from material fields. File selection remains local until explicit upload; replacing the file clears approval. Bounds, discard, retry IDs and dependent-reply removal remain intact. The server remains authoritative for ownership, limits and restricted-data policy.

Avoid: Keep saved preferences and uploads in their conversation context. Require explicit approval before saving.

Responsive behavior: Keep the trigger and popover usable at mobile widths with a long file name.

### Product usage

- [apps/web/src/features/agent/page.tsx](../../../apps/web/src/features/agent/page.tsx)

### Examples

- **Conversation materials** (`agent-materials-disabled`): Disabled synthetic material settings; no live upload or preference request.
- **Owned conversation attachments** (`agent-materials-owned`): Synthetic file metadata and custom presentation with writes disabled; use the plus trigger to inspect the floating views.

## SidebarIcon

Decorative panel icon for the conversation sidebar controls.

Category: Navigation. Scope: feature-specific. Owner: agent.

Source: [apps/web/src/features/agent/sidebar.tsx](../../../apps/web/src/features/agent/sidebar.tsx) (export `SidebarIcon`). Metadata: [apps/web/src/features/agent/components.docs.json](../../../apps/web/src/features/agent/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |

### States

- Inherits the current text color

Accessibility: The SVG is hidden from assistive technology. Name the enclosing control.

Usage: Place inside an accessible control that opens or closes the conversation sidebar.

Avoid: Keep toggle behavior and state on the button.

Responsive behavior: Keep the 20-pixel drawing inside a larger interactive target on small screens.

### Product usage

- [apps/web/src/features/agent/page.tsx](../../../apps/web/src/features/agent/page.tsx)
- [apps/web/src/features/agent/sidebar.tsx](../../../apps/web/src/features/agent/sidebar.tsx)

### Examples

- **Sidebar toggle** (`agent-sidebar-icon`): Decorative icon in a named button.

```tsx
<button type="button" aria-label="Abrir painel"><SidebarIcon /></button>
```


## Avatar

Decorative initials derived from the signed-in name.

Category: Data Display. Scope: feature-specific. Owner: identity.

Source: [apps/web/src/features/identity/navigation.tsx](../../../apps/web/src/features/identity/navigation.tsx) (export `Avatar`). Metadata: [apps/web/src/features/identity/components.docs.json](../../../apps/web/src/features/identity/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `name` | `string` | Display name used to derive up to two initials. | Yes | — |

### States

- Single word
- Multiple words
- Fallback for an empty name

Accessibility: The avatar is aria-hidden. Provide an accessible name on the parent control.

Usage: Place beside the display name or inside a named account control.

Avoid: Do not use initials as a unique person identifier.

Responsive behavior: Keep the initials visible when the surrounding text is collapsed.

### Product usage

- [apps/web/src/features/identity/admin.tsx](../../../apps/web/src/features/identity/admin.tsx)
- [apps/web/src/features/identity/groups.tsx](../../../apps/web/src/features/identity/groups.tsx)
- [apps/web/src/features/identity/navigation.tsx](../../../apps/web/src/features/identity/navigation.tsx)

### Examples

- **Account initials** (`identity-avatar`): Static example with a synthetic display name.

```tsx
<Avatar name="Pessoa Exemplo" />
```


## LocalSignIn

Local credential form for direct or embedded sessions, including verification challenges and required enrollment.

Category: Forms. Scope: feature-specific. Owner: identity.

Source: [apps/web/src/features/identity/session.tsx](../../../apps/web/src/features/identity/session.tsx) (export `LocalSignIn`). Metadata: [apps/web/src/features/identity/components.docs.json](../../../apps/web/src/features/identity/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `surface` | `Surface` | Direct, PDT Connect or Sankhya host context. | Yes | — |
| `submitLabel` | `string` | First-step submit text. | No | Entrar |
| `onAuthenticated` | `(token: string, expiresIn: number) => Promise<void> \| void` | Passes the authenticated session to its owner. | Yes | — |

### States

- Credentials
- Verification challenge
- Required enrollment
- Submitting
- Sign-in failed

Accessibility: Labels identify native inputs and an alert reports sign-in errors.

Usage: Render one local form in an identity flow that supports this method. Hand the resulting session to its owner.

Avoid: Keep credentials and returned tokens out of URLs and browser storage.

Responsive behavior: Keep fields and error feedback visible at narrow embedded widths.

### Product usage

- [apps/web/src/features/identity/pages.tsx](../../../apps/web/src/features/identity/pages.tsx)
- [apps/web/src/features/identity/session.tsx](../../../apps/web/src/features/identity/session.tsx)

### Examples

- **Direct sign-in** (`identity-local-sign-in`): Static form contract. In the application the session owner handles authentication.

```tsx
<LocalSignIn surface="direct" onAuthenticated={() => {}} />
```


## ProviderButton

Starts a direct PDT Connect or Sankhya identity flow and follows the server-provided redirect.

Category: Actions. Scope: feature-specific. Owner: identity.

Source: [apps/web/src/features/identity/pages.tsx](../../../apps/web/src/features/identity/pages.tsx) (export `ProviderButton`). Metadata: [apps/web/src/features/identity/components.docs.json](../../../apps/web/src/features/identity/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `provider` | `Provider` | Enabled external provider. | Yes | — |
| `intent` | `Intent` | Requested login, link, reauthentication or invitation flow. | No | login |
| `token` | `string \| null` | Current access token for a session-bound intent. | No | null |
| `invitation` | `string` | Invitation for the invitation flow. | No | — |
| `resumeFirstAccess` | `boolean` | Asks the service to resume first access. | No | — |
| `label` | `string` | Overrides the provider and intent label. | No | — |

### States

- Available
- Redirect pending
- Provider start failed

Accessibility: The native button includes a text label and disables activation while busy.

Usage: Choose a provider advertised by the service and supply the intent and corresponding session context.

Avoid: Use the host handshake for embedded sign-in. Never put provider secrets in browser code.

Responsive behavior: Allow room for the full provider name and any failure message.

### Product usage

- [apps/web/src/features/identity/account.tsx](../../../apps/web/src/features/identity/account.tsx)
- [apps/web/src/features/identity/pages.tsx](../../../apps/web/src/features/identity/pages.tsx)

### Examples

- **PDT Connect sign-in** (`identity-provider-button`): Code only. The portal does not initiate a provider redirect.

```tsx
<ProviderButton provider="pdt" />
```


## TotpEnrollment

Authenticator setup shared by account settings and mandatory sign-in enrollment.

Category: Forms. Scope: feature-specific. Owner: identity.

Source: [apps/web/src/features/identity/totp.tsx](../../../apps/web/src/features/identity/totp.tsx) (export `TotpEnrollment`). Metadata: [apps/web/src/features/identity/components.docs.json](../../../apps/web/src/features/identity/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `start` | `() => Promise<Secret>` | Begins setup and returns the transient secret and authenticator URI. | Yes | — |
| `confirm` | `(setup: string, code: string) => Promise<Confirmed>` | Confirms one code and returns recovery codes and the new session. | Yes | — |
| `onDone` | `(accessToken: string, expiresIn: number) => void` | Receives the new in-memory session after the person acknowledges the recovery codes. | Yes | — |
| `autoStart` | `boolean` | Starts immediately when enrollment is mandatory. | No | false |

### States

- Ready to start
- Secret available
- Confirmation failed
- Recovery codes available

Accessibility: Headings label each phase. Keep the code field and final acknowledgement reachable by keyboard.

Usage: Connect the callbacks to the same enrollment flow. Show recovery codes once and require acknowledgement.

Avoid: Keep setup secrets and recovery codes out of logs, storage and portal previews.

Responsive behavior: Allow setup instructions and recovery codes to wrap without clipping on narrow displays.

### Product usage

- [apps/web/src/features/identity/pages.tsx](../../../apps/web/src/features/identity/pages.tsx)
- [apps/web/src/features/identity/session.tsx](../../../apps/web/src/features/identity/session.tsx)

### Examples

- **Enrollment callbacks** (`identity-totp-enrollment`): The static example supplies unavailable callbacks and contains no enrollment data.

```tsx
<TotpEnrollment start={() => Promise.reject(new Error("Unavailable"))} confirm={() => Promise.reject(new Error("Unavailable"))} onDone={() => {}} />
```


## TotpSetup

Connects authenticator enrollment to the signed-in account API.

Category: Forms. Scope: feature-specific. Owner: identity.

Source: [apps/web/src/features/identity/pages.tsx](../../../apps/web/src/features/identity/pages.tsx) (export `TotpSetup`). Metadata: [apps/web/src/features/identity/components.docs.json](../../../apps/web/src/features/identity/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `token` | `string` | In-memory identity access token for the current session. | Yes | — |
| `onDone` | `(accessToken: string, expiresIn: number) => void` | Receives the new in-memory session after the person acknowledges the recovery codes. | Yes | — |

### States

- Ready to start
- Secret available
- Confirmation failed
- Recovery codes available

Accessibility: Headings label each phase. Keep the code field and final acknowledgement reachable by keyboard.

Usage: Use with an authenticated account and update the active session when setup completes.

Avoid: For required enrollment during sign-in use the challenge-specific callbacks in LocalSignIn.

Responsive behavior: Allow setup instructions and recovery codes to wrap without clipping on narrow displays.

### Product usage

- [apps/web/src/features/identity/account.tsx](../../../apps/web/src/features/identity/account.tsx)
- [apps/web/src/features/identity/pages.tsx](../../../apps/web/src/features/identity/pages.tsx)

### Examples

- **Account setup** (`identity-totp-setup`): Static binding without a live session.

```tsx
<TotpSetup token="" onDone={() => {}} />
```


## PermissionGrants

Displays source-scoped grants for a person or group and delegates edits to the authorized caller.

Category: Forms. Scope: feature-specific. Owner: identity.

Source: [apps/web/src/features/identity/permissions.tsx](../../../apps/web/src/features/identity/permissions.tsx) (export `PermissionGrants`). Metadata: [apps/web/src/features/identity/components.docs.json](../../../apps/web/src/features/identity/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `token` | `string` | In-memory identity access token for the current session. | Yes | — |
| `catalog` | `readonly CatalogEntry[]` | Server-provided permission definitions and supported restriction dimensions. | Yes | — |
| `grants` | `readonly Grant[]` | Direct grants for this subject. | Yes | — |
| `access` | `readonly AccessEntry[]` | Effective person permissions with origins. Omit for groups. | No | — |
| `restrictionsAvailable` | `boolean` | Indicates whether restriction values can be resolved. | Yes | — |
| `busy` | `boolean` | Disables grant actions while an edit is pending. | Yes | — |
| `onGrant` | `(permission: string, restrictions: RestrictionInput) => void` | Requests a grant or a replacement of its restrictions. An empty list requests unrestricted scope. | Yes | — |
| `onRevoke` | `(permission: string) => void` | Requests removal of the direct grant. | Yes | — |

### States

- Inherited access
- Direct grant
- No grant
- Editing restrictions
- Busy

Accessibility: Headings group permissions by source. Text conveys grant state independently of badge color.

Usage: Keep direct grants and effective access distinct. Refresh server state after each edit.

Avoid: Button availability never authorizes a mutation. Enforce permission and restriction rules on the server.

Responsive behavior: Allow long restriction descriptions to wrap before the action row.

### Product usage

- [apps/web/src/features/identity/admin.tsx](../../../apps/web/src/features/identity/admin.tsx)
- [apps/web/src/features/identity/groups.tsx](../../../apps/web/src/features/identity/groups.tsx)

### Examples

- **Empty grant list** (`identity-permission-grants`): Code only. No restriction lookups or permission changes are performed.

```tsx
<PermissionGrants token="" catalog={[]} grants={[]} restrictionsAvailable={false} busy={false} onGrant={() => {}} onRevoke={() => {}} />
```


## ProductAnswer

Presents the products a lookup found in the Pilar da Terra (VR Master) registration with how each criterion was understood.

Category: Data Display. Scope: feature-specific. Owner: products.

Source: [apps/web/src/features/products/results.tsx](../../../apps/web/src/features/products/results.tsx) (export `ProductAnswer`). Metadata: [apps/web/src/features/products/components.docs.json](../../../apps/web/src/features/products/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `answer` | `ProductAnswerData` | Generated SDK agent result: each criterion with the records or classification paths it resolved to, exclusions and the business rule of its relationship; counts per section, notes, the exact total and up to 200 products. | Yes | — |

### States

- Classification with exclusions
- Several criteria combined
- List shorter than the total
- No products

Accessibility: A group named by its level-2 source heading; criteria in a description list; a native captioned table with scoped headers that states when only the first products are listed.

Usage: Render only validated API results. Always show the interpretation beside the list: classification paths, exclusions and relationship rules are how a person checks what was selected.

Avoid: Use ProductOptions to request clarification before rendering resolved products.

Responsive behavior: Check long classifications and the result table on narrow screens.

### Product usage

- [apps/web/src/features/agent/page.tsx](../../../apps/web/src/features/agent/page.tsx)

### Examples

- **Category with an exclusion** (`product-answer-category`): Synthetic classification paths and products; the preview makes no API, provider or ERP request.

## ProductOptions

Presents the numbered choices of a product clarification, such as two interpretations of a word or several matching buyers.

Category: Data Display. Scope: feature-specific. Owner: products.

Source: [apps/web/src/features/products/results.tsx](../../../apps/web/src/features/products/results.tsx) (export `ProductOptions`). Metadata: [apps/web/src/features/products/components.docs.json](../../../apps/web/src/features/products/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `options` | `ProductOptionsData` | Generated SDK agent result with the dimension, the asked words and numbered option labels. | Yes | — |
| `onChoose` | `(number: number) => void` | Sends the chosen number as the next message; absent for earlier turns, which show the options as text. | No | — |

### States

- Choosable
- Historical

Accessibility: A group named by its title; each choice is a native button whose text includes its number, so typing the number is equivalent.

Usage: Option labels can be personal data such as buyer names: they appear only in this result, never in the reply text that later turns send to the model.

Avoid: Do not send labels as part of subsequent reply text. Submit only a selected number.

Responsive behavior: Allow choice labels to wrap while keeping the option number visible.

### Product usage

- [apps/web/src/features/agent/page.tsx](../../../apps/web/src/features/agent/page.tsx)

### Examples

- **Two interpretations** (`product-options-choice`): Synthetic choices; selecting one shows a local message and makes no request.

## SalesResults

Presents validated sales aggregates of one source, distinct units, comparisons and matched products.

Category: Data Display. Scope: feature-specific. Owner: sales.

Source: [apps/web/src/features/sales/results.tsx](../../../apps/web/src/features/sales/results.tsx) (export `SalesResults`). Metadata: [apps/web/src/features/sales/components.docs.json](../../../apps/web/src/features/sales/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `result` | `SalesResult` | Generated SDK response containing server-owned rows, exact decimal totals, comparison periods and warnings. | Yes | — |
| `source` | `SalesSource` | Source of the result; selects its measure labels. Defaults to sankhya. | No | sankhya |

### States

- Empty sales
- Table
- Single-unit monthly chart
- Comparison details
- Matched products

Accessibility: Native captioned tables, scoped headers, text values beside chart bars, pressed-state view buttons and native details controls.

Usage: Render only validated API results. Charts are available for monthly data sharing one unit; different quantity units, including VRMaster packaging types, never share a chart or total.

Avoid: Do not compare incompatible units in a chart or combine their totals.

Responsive behavior: Keep tables usable at narrow widths. Retain units and month labels in chart view.

### Product usage

- [apps/web/src/features/sales/results.tsx](../../../apps/web/src/features/sales/results.tsx)

### Examples

- **Monthly sales with comparison** (`sales-monthly-results`): Synthetic decimal sales and prior-year totals; the preview makes no API or provider request.

## SalesAnswer

Presents a sales answer with one labeled section per queried source: MNS (Sankhya), Pilar da Terra (VR Master) or both.

Category: Data Display. Scope: feature-specific. Owner: sales.

Source: [apps/web/src/features/sales/results.tsx](../../../apps/web/src/features/sales/results.tsx) (export `SalesAnswer`). Metadata: [apps/web/src/features/sales/components.docs.json](../../../apps/web/src/features/sales/components.docs.json).

### Props

| Name | Type | Meaning | Required | Default |
| --- | --- | --- | --- | --- |
| `answer` | `SalesAnswerData` | Generated SDK agent result: the selection and a section per source with its status, reason and result. | Yes | — |

### States

- One source
- Both sources
- Source unavailable
- Measure unavailable in a source

Accessibility: Each source is a group named by its level-2 heading, not a landmark, so repeated answers stay distinct; status text explains a missing result without relying on color.

Usage: Never add figures across sections: each source keeps its own totals, and a failed source is reported beside the other source's result.

Avoid: Keep unavailable sources distinct from answered sources with zero results.

Responsive behavior: Keep source headings with their results and check long tables on narrow screens.

### Product usage

- [apps/web/src/features/agent/page.tsx](../../../apps/web/src/features/agent/page.tsx)

### Examples

- **Both sources, one unavailable** (`sales-answer-both-sources`): Synthetic Tudo answer with a Sankhya total and an unavailable VRMaster; the preview makes no API or provider request.
