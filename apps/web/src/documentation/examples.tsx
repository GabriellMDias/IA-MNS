import { ButtonStates } from "./recipes/button-states.js";
import { TextFieldStates } from "./recipes/text-field-states.js";
import { UnavailableReload } from "./recipes/unavailable-reload.js";
import "./patterns.css";

export function Example({ id }: { id: string }) {
  switch (id) {
    case "button-states":
      return <ButtonStates />;
    case "text-field-states":
      return <TextFieldStates />;
    case "unavailable-reload":
      return <UnavailableReload />;
    default:
      return null;
  }
}
