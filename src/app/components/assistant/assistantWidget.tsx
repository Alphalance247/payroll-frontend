"use client";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { ChatMessage, Conversation } from "@/types/assistant";
import { useSendAssistantMessage } from "@/app/hooks/useQueries/assistant/useSendAssistantMessage";
import type { AssistantConversationSummary } from "@/app/hooks/useQueries/assistant/useAssistantConversations";
import { useAssistantConversation } from "@/app/hooks/useQueries/assistant/useAssistantConversation";
import { useClearAssistantConversations } from "@/app/hooks/useQueries/assistant/useClearAssistantConversations";
import { useDeleteAssistantConversation } from "@/app/hooks/useQueries/assistant/useDeleteAssistantConversation";
import toast from "react-hot-toast";
import AssistantFloatingButton from "./assistantFloatingButton";
import AssistantPanel from "./assistantPanel";
import {
  readAssistantSession,
  saveAssistantSession,
} from "./data/assistantSessionStorage";

// Restores the conversation that was open before a reload: a shell with the
// backend id and no messages, which then loads via
// GET /assistant/conversations/{id}. A reply that was still being prepared
// comes back empty and resumes polling on its own.
const restoreConversation = (conversationId: string | null): Conversation[] =>
  conversationId
    ? [
        {
          id: `chat_${conversationId}`,
          conversationId,
          title: "",
          createdAt: new Date().toISOString(),
          messages: [],
        },
      ]
    : [];

// Read once per mount. This component only mounts on the client (see
// AdminAssistant), so reading storage during the first render is safe.
const AssistantWidget = () => {
  const [initial] = useState(readAssistantSession);
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(initial.isOpen);
  const [expanded, setExpanded] = useState(initial.expanded);
  // Conversations opened in this session, with their messages. Held here (not
  // in the panel) so closing and reopening keeps them. The History list
  // itself comes from GET /assistant/conversations.
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    restoreConversation(initial.conversationId),
  );
  // null = main assistant view (no conversation open)
  const [activeId, setActiveId] = useState<string | null>(() =>
    initial.conversationId ? `chat_${initial.conversationId}` : null,
  );

  const [pendingId, setPendingId] = useState<string | null>(null);
  // Files sent with each question (by user message id), so Retry can resend
  // them along with the text. Files can't be rebuilt from the message itself.
  const sentFilesRef = useRef(new Map<string, File[]>());
  const { mutate, isPending } = useSendAssistantMessage();
  const { mutate: clearHistory, isPending: isClearingHistory } =
    useClearAssistantConversations();
  const { mutate: deleteConversation, deletingId } =
    useDeleteAssistantConversation();

  const activeConversation = conversations.find((c) => c.id === activeId);

  // A conversation opened from History starts with no local messages: load
  // them with GET /assistant/conversations/{id}.
  const needsHistory =
    !!activeConversation?.conversationId &&
    activeConversation.messages.length === 0;
  const conversationQuery = useAssistantConversation(
    activeConversation?.conversationId,
    needsHistory,
  );
  const loadedMessages = conversationQuery.data?.messages ?? [];

  const activeMessages = activeConversation?.messages.length
    ? activeConversation.messages
    : loadedMessages;

  // Keep the reload snapshot in sync. The backend id is only known once the
  // first POST succeeds, so a brand-new chat is saved from that point on.
  const activeBackendId = activeConversation?.conversationId ?? null;
  useEffect(() => {
    saveAssistantSession({ isOpen, expanded, conversationId: activeBackendId });
  }, [isOpen, expanded, activeBackendId]);

  const conversationStatus = !needsHistory
    ? null
    : conversationQuery.isLoading
      ? "loading"
      : conversationQuery.isError
        ? "error"
        : null;

  const appendMessage = (conversationId: string, message: ChatMessage) =>
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, message] }
          : c,
      ),
    );

  const handleSend = (text: string, files: File[] = []) => {
    const question = text.trim();
    if (!question || isPending) return;

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      createdAt: now,
      status: "complete",
      blocks: [{ type: "text", content: question }],
    };

    // Follow-up if the open conversation already has a backend id.
    const backendConversationId = activeConversation?.conversationId;

    let conversationId = activeId;
    if (conversationId === null) {
      conversationId = `chat_${Date.now()}`;
      const created: Conversation = {
        id: conversationId,
        title: question,
        createdAt: now,
        messages: [userMessage],
      };
      setConversations((prev) => [created, ...prev]);
      setActiveId(conversationId);
    } else {
      // Seed with any messages loaded from the server so they aren't lost
      // once the conversation starts holding its own messages.
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: [
                  ...(c.messages.length ? c.messages : loadedMessages),
                  userMessage,
                ],
              }
            : c,
        ),
      );
    }

    const targetId = conversationId;
    setPendingId(targetId);
    if (files.length) sentFilesRef.current.set(userMessage.id, files);

    mutate(
      { content: question, conversationId: backendConversationId, files },
      {
        // The server echoes the user's message and adds the assistant reply
        // message (with steps). Swap our optimistic user message for the
        // server's copy and keep the backend's conversation_id. The reply
        // message renders itself and polls GET /assistant/messages/{reply_id}
        // until it's no longer "processing".
        onSuccess: ({ conversation_id, messages }) => {
          // Re-key the files to the server's copy of the question.
          if (files.length) {
            sentFilesRef.current.delete(userMessage.id);
            const serverQuestion = messages.find((m) => m.role === "user");
            if (serverQuestion) {
              sentFilesRef.current.set(serverQuestion.id, files);
            }
          }
          setConversations((prev) =>
            prev.map((c) =>
              c.id === targetId
                ? {
                    ...c,
                    conversationId: conversation_id,
                    messages: [
                      ...c.messages.filter((m) => m.id !== userMessage.id),
                      ...messages,
                    ],
                  }
                : c,
            ),
          );
          // A new conversation now exists on the backend: refresh History.
          if (!backendConversationId) {
            queryClient.invalidateQueries({
              queryKey: ["assistant-conversations"],
            });
          }
        },
        // The request itself failed (often the network). Add a failed reply;
        // it renders a Retry button that resends this question.
        onError: () =>
          appendMessage(targetId, {
            id: `error_${Date.now()}`,
            role: "assistant",
            createdAt: new Date().toISOString(),
            status: "failed",
            blocks: [],
          }),
      },
    );
  };

  // Retry a failed reply: drop it and the question before it, then send that
  // question again.
  const handleRetry = (failedMessageId: string) => {
    if (isPending || !activeId) return;
    const index = activeMessages.findIndex((m) => m.id === failedMessageId);
    const question = activeMessages
      .slice(0, index)
      .reverse()
      .find((m) => m.role === "user");
    const questionBlock = question?.blocks.find((b) => b.type === "text");
    if (index === -1 || !question || questionBlock?.type !== "text") return;

    const remaining = activeMessages.filter(
      (m) => m.id !== failedMessageId && m.id !== question.id,
    );
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, messages: remaining } : c)),
    );
    const files = sentFilesRef.current.get(question.id) ?? [];
    sentFilesRef.current.delete(question.id);
    handleSend(questionBlock.content, files);
  };

  // Opening a History item: reuse it if it was opened this session, otherwise
  // open it; its messages then load via GET /assistant/conversations/{id}.
  const handleSelectConversation = (summary: AssistantConversationSummary) => {
    const existing = conversations.find((c) => c.conversationId === summary.id);
    if (existing) {
      setActiveId(existing.id);
      return;
    }
    const id = `chat_${summary.id}`;
    setConversations((prev) => [
      {
        id,
        conversationId: summary.id,
        title: summary.title,
        createdAt: summary.created,
        messages: [],
      },
      ...prev,
    ]);
    setActiveId(id);
  };

  // History trash icon: DELETE /assistant/conversations/{id}. If it's the
  // open conversation, go back to the home view.
  const handleDeleteConversation = (backendId: string) => {
    if (deletingId) return;
    deleteConversation(backendId, {
      onSuccess: () => {
        const local = conversations.find((c) => c.conversationId === backendId);
        setConversations((prev) =>
          prev.filter((c) => c.conversationId !== backendId),
        );
        if (local && local.id === activeId) setActiveId(null);
        queryClient.removeQueries({
          queryKey: ["assistant-conversation", backendId],
        });
        queryClient.invalidateQueries({ queryKey: ["assistant-conversations"] });
        toast.success("Conversation deleted");
      },
      onError: (error) => {
        const data = error.response?.data as { message?: string } | undefined;
        toast.error(
          data?.message || "Couldn't delete this conversation. Please try again.",
        );
      },
    });
  };

  // History "Clear all": DELETE /assistant/conversations.
  const handleClearHistory = () =>
    clearHistory(undefined, {
      onSuccess: () => {
        setConversations([]);
        setActiveId(null);
        queryClient.invalidateQueries({ queryKey: ["assistant-conversations"] });
        toast.success("History cleared");
      },
      onError: (error) => {
        const data = error.response?.data as { message?: string } | undefined;
        toast.error(data?.message || "Couldn't clear history. Please try again.");
      },
    });

  return (
    <>
      {isOpen ? (
        <AssistantPanel
          onClose={() => setIsOpen(false)}
          onBack={() => setActiveId(null)}
          onNewChat={() => setActiveId(null)}
          expanded={expanded}
          onToggleExpanded={() => setExpanded((open) => !open)}
          onRetry={handleRetry}
          messages={activeMessages}
          isLoading={isPending && pendingId === activeId}
          isBusy={isPending}
          onSend={handleSend}
          activeConversationId={activeConversation?.conversationId ?? null}
          onSelectConversation={handleSelectConversation}
          conversationStatus={conversationStatus}
          onRetryConversation={() => conversationQuery.refetch()}
          onClearHistory={handleClearHistory}
          isClearingHistory={isClearingHistory}
          onDeleteConversation={handleDeleteConversation}
          deletingConversationId={deletingId}
        />
      ) : (
        <AssistantFloatingButton onClick={() => setIsOpen(true)} />
      )}
    </>
  );
};

export default AssistantWidget;
