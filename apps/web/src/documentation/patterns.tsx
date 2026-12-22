import { EquipmentForm } from "./recipes/form.js";
import { EquipmentFilters } from "./recipes/filters.js";
import { EquipmentTable } from "./recipes/table.js";
import { DeleteEquipment } from "./recipes/confirmation.js";
import { EquipmentDetail } from "./recipes/detail.js";
import { InventoryRefresh } from "./recipes/loading.js";
import { EmptyInventory } from "./recipes/empty.js";
import { InventoryRecovery } from "./recipes/error.js";
import "./patterns.css";

export const patterns = [
  {
    id: "form",
    title: "Form",
    description:
      "Add an item. Correct a short name or try Field recorder to see a duplicate. Keep the draft on failure and clear it only after success.",
    source: "apps/web/src/documentation/recipes/form.tsx",
    render: EquipmentForm,
  },
  {
    id: "filters",
    title: "Filters",
    description:
      "Search for Studio and limit results to available items. Announce the result count and offer a single way to clear both filters.",
    source: "apps/web/src/documentation/recipes/filters.tsx",
    render: EquipmentFilters,
  },
  {
    id: "table",
    title: "Data table",
    description:
      "Sort by name or filter by location. Reset pagination on either change. For a product screen, persist shareable list settings in the URL.",
    source: "apps/web/src/documentation/recipes/table.tsx",
    render: EquipmentTable,
  },
  {
    id: "confirmation",
    title: "Confirmation",
    description:
      "Open a deletion dialog. Focus starts on the safe choice. Press Escape to cancel or confirm and restore the sample.",
    source: "apps/web/src/documentation/recipes/confirmation.tsx",
    render: DeleteEquipment,
  },
  {
    id: "detail",
    title: "Details",
    description:
      "Switch between items. Show identifying facts first and keep handling notes available on demand. In product routes, put the selected ID in the URL.",
    source: "apps/web/src/documentation/recipes/detail.tsx",
    render: EquipmentDetail,
  },
  {
    id: "loading",
    title: "Loading",
    description:
      "Refresh availability. Keep previous results visible during the simulated wait and prevent duplicate requests until the update completes.",
    source: "apps/web/src/documentation/recipes/loading.tsx",
    render: InventoryRefresh,
  },
  {
    id: "empty",
    title: "Empty state",
    description:
      "Explain why the inventory is empty and offer a first action. Clear the sample to try again.",
    source: "apps/web/src/documentation/recipes/empty.tsx",
    render: EmptyInventory,
  },
  {
    id: "error",
    title: "Error recovery",
    description:
      "Retry a failed read and restore focus when the action disappears. Check uncertain writes before offering a retry.",
    source: "apps/web/src/documentation/recipes/error.tsx",
    render: InventoryRecovery,
  },
] as const;
