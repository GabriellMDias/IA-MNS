import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnknownWriteOutcome } from "../api-client.js";
import { approvalApi, type ApprovalRequest } from "./api.js";
import { useCredential } from "./credential.js";

type Attempt = Readonly<{
  key: string;
  title: string;
  description: string | null;
}>;

function useDraftState() {
  const { token, isCurrentSession } = useCredential();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [recovery, setRecovery] = useState<Attempt | null>(null);
  const inFlight = useRef(false);

  function clearDraft() {
    setTitle("");
    setDescription("");
    setRecovery(null);
  }

  const create = useMutation({
    // An offline submission must fail visibly instead of queueing a later write.
    networkMode: "always",
    mutationFn: (attempt: Attempt) =>
      approvalApi(token!).create(
        attempt.title,
        attempt.description,
        attempt.key,
      ),
    onSuccess: async () => {
      if (!isCurrentSession()) return;
      clearDraft();
      await qc.invalidateQueries({ queryKey: ["approval", "list"] });
    },
    onError: (error, attempt) => {
      // A known rejection of a replay cannot resolve an earlier lost response.
      if (isCurrentSession() && isUnknownWriteOutcome(error))
        setRecovery(attempt);
    },
    onSettled: () => {
      inFlight.current = false;
    },
  });

  function submit(onSuccess: (item: ApprovalRequest) => void) {
    if (inFlight.current || !isCurrentSession() || !title.trim()) return;
    inFlight.current = true;
    create.mutate(
      recovery ?? {
        key: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim() || null,
      },
      { onSuccess },
    );
  }

  function startAnother() {
    if (inFlight.current || !recovery) return;
    create.reset();
    clearDraft();
  }

  return {
    title,
    setTitle,
    description,
    setDescription,
    recovery,
    create,
    submit,
    startAnother,
  };
}

// Keep an uncertain attempt while the owner inspects details. Disconnecting
// unmounts this provider, even if the next connection uses the same token.
const DraftContext = createContext<ReturnType<typeof useDraftState> | null>(
  null,
);

export function DraftProvider({ children }: { children: ReactNode }) {
  const draft = useDraftState();
  return (
    <DraftContext.Provider value={draft}>{children}</DraftContext.Provider>
  );
}

export function useDraft() {
  const draft = useContext(DraftContext);
  if (!draft) throw new Error("DraftProvider is missing.");
  return draft;
}
