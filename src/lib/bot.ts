import type { AskResponse, HistoryTurn } from "../../shared/api";
import { matchFaq } from "./matcher";

export type ReplySource = "claude" | "offline";

export interface BotReply extends AskResponse {
  source: ReplySource;
}

const HANDOFF_REQUEST = /\b(human|person|agent|operator|representative|call me|speak to|talk to)\b/i;
const GREETING = /^\s*(hi|hello|hey|hiya|good (morning|afternoon|evening)|thanks|thank you|ok|okay|cool|great)\b[\s!.]*$/i;

/** True when the customer is explicitly asking for a person. */
export function wantsHuman(text: string): boolean {
  return HANDOFF_REQUEST.test(text);
}

const AI_TIMEOUT_MS = 25_000;

/**
 * Get the bot's reply: Claude first, and the offline matcher if the API is
 * down, slow, or not configured. The demo never dead-ends.
 */
export async function getBotReply(question: string, history: HistoryTurn[]): Promise<BotReply> {
  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, history }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`AI unavailable (${res.status})`);
    return { ...((await res.json()) as AskResponse), source: "claude" };
  } catch (error) {
    console.info("Using offline matcher:", error);
    return offlineReply(question);
  }
}

function offlineReply(question: string): BotReply {
  if (GREETING.test(question)) {
    return {
      action: "answer",
      reply: "Happy to help! Ask me about our services, getting started, pricing or after-hours support.",
      sourceIds: [],
      source: "offline",
    };
  }
  const match = matchFaq(question);
  if (!match) {
    return {
      action: "handoff",
      reply: "I'm not sure I have the right answer for that one. Let me connect you with someone from our team.",
      sourceIds: [],
      source: "offline",
    };
  }
  return { action: "answer", reply: match.faq.answer, sourceIds: [match.faq.id], source: "offline" };
}
