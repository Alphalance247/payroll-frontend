// A small snapshot of the assistant's UI, kept in sessionStorage so a full
// reload restores it in the same tab (but not in a new tab or a later visit).
// Messages are NOT stored: they're reloaded from the server via
// GET /assistant/conversations/{id}.
//
// Storage can be missing or throw (private mode, blocked site data), so every
// access is guarded; failures just mean "nothing restored".
const KEY = "assistant:session";

export interface AssistantSessionSnapshot {
  isOpen: boolean;
  expanded: boolean;
  /** Backend conversation_id of the open conversation, if any. */
  conversationId: string | null;
}

const EMPTY: AssistantSessionSnapshot = {
  isOpen: false,
  expanded: false,
  conversationId: null,
};

export const readAssistantSession = (): AssistantSessionSnapshot => {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<AssistantSessionSnapshot>;
    return {
      isOpen: parsed.isOpen === true,
      expanded: parsed.expanded === true,
      conversationId:
        typeof parsed.conversationId === "string" ? parsed.conversationId : null,
    };
  } catch {
    return EMPTY;
  }
};

export const saveAssistantSession = (snapshot: AssistantSessionSnapshot) => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore: persistence is a convenience, not a requirement.
  }
};

/** Called on logout so the next user doesn't inherit this session's chat. */
export const clearAssistantSession = () => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Ignore.
  }
};
