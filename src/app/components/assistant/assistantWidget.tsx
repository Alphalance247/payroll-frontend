"use client";
import { useState } from "react";
import type { ChatMessage, Conversation } from "@/types/assistant";
import { useSendAssistantMessage } from "@/app/hooks/useQueries/assistant/useSendAssistantMessage";
import AssistantFloatingButton from "./assistantFloatingButton";
import AssistantPanel from "./assistantPanel";

const AssistantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  // Temporary local storage of conversations until the real API is wired.
  // Held here (not in the panel) so closing and reopening keeps them.
  const [conversations, setConversations] = useState<Conversation[]>([]);
  // null = main assistant view (no conversation open)
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const { mutate, isPending } = useSendAssistantMessage();

  const activeMessages =
    conversations.find((c) => c.id === activeId)?.messages ?? [];

  const appendMessage = (conversationId: string, message: ChatMessage) =>
    // No-op if the conversation was deleted while the request was in flight.
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, message] }
          : c,
      ),
    );

  const handleSend = (text: string) => {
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
      appendMessage(conversationId, userMessage);
    }

    const targetId = conversationId;
    setPendingId(targetId);

    mutate(question, {
      onSuccess: (reply) => appendMessage(targetId, reply),
      onError: () =>
        appendMessage(targetId, {
          id: `error_${Date.now()}`,
          role: "assistant",
          createdAt: new Date().toISOString(),
          status: "error",
          blocks: [
            { type: "text", content: "Something went wrong. Please try again." },
          ],
        }),
    });
  };

  const handleDelete = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const handleClearAll = () => {
    setConversations([]);
    setActiveId(null);
  };

  return (
    <>
      {isOpen ? (
        <AssistantPanel
          onClose={() => setIsOpen(false)}
          onBack={() => setActiveId(null)}
          onNewChat={() => setActiveId(null)}
          messages={activeMessages}
          isLoading={isPending && pendingId === activeId}
          isBusy={isPending}
          onSend={handleSend}
          conversations={conversations}
          activeConversationId={activeId}
          onSelectConversation={setActiveId}
          onDeleteConversation={handleDelete}
          onClearHistory={handleClearAll}
        />
      ) : (
        <AssistantFloatingButton onClick={() => setIsOpen(true)} />
      )}
    </>
  );
};

export default AssistantWidget;
