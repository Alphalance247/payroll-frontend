import type { ChatMessage } from "@/types/assistant";
import { findFeatureForText } from "./knowledgeBase";
import {
  MOCK_REPLIES_BY_PROMPT,
  sampleBonusSpendByTeam,
  samplePayrollBreakdown,
} from "./mockResponses";

const freshReply = (reply: ChatMessage): ChatMessage => ({
  ...reply,
  id: `${reply.id}_${Date.now()}`,
  createdAt: new Date().toISOString(),
});

/**
 * Stands in for the backend until the real endpoint exists:
 * one request in, one complete ChatMessage out (no streaming).
 * Swap the body for an axiosInstance call once the contract is confirmed.
 */
export const getMockAssistantReply = async (
  question: string,
): Promise<ChatMessage> => {
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const canned = MOCK_REPLIES_BY_PROMPT[question];
  if (canned) return freshReply(canned);

  if (/bonus.*team|team.*bonus|each team/i.test(question)) {
    return freshReply(sampleBonusSpendByTeam);
  }

  if (/payroll.*(cost|breakdown)|breakdown/i.test(question)) {
    return freshReply(samplePayrollBreakdown);
  }

  const feature = findFeatureForText(question);

  if (feature) {
    return {
      id: `mock_${Date.now()}`,
      role: "assistant",
      createdAt: new Date().toISOString(),
      status: "complete",
      blocks: [
        { type: "text", content: `You can find that under **${feature.title}**.` },
        {
          type: "feature_link",
          label: `Open ${feature.title}`,
          href: feature.href,
          description: feature.description,
        },
      ],
    };
  }

  return {
    id: `mock_${Date.now()}`,
    role: "assistant",
    createdAt: new Date().toISOString(),
    status: "complete",
    blocks: [{ type: "text", content: "Sorry, I couldn't find an answer to that." }],
  };
};
