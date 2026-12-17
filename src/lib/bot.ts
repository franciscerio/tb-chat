import { AI_NOT_CONFIGURED, type AskResponse, type HistoryTurn } from "../../shared/api";
import { matchFaq } from "./matcher";

/** "claude" = live AI reply; "simulated" = keyword-matched FAQ answer (no API needed). */
export type ReplySource = "claude" | "simulated";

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

/** Set once the server reports it has no API key, so later messages skip the network call. */
let aiConfigured = true;

/**
 * Get the bot's reply: Claude when an API key is configured, otherwise (or if
 * the API is down or slow) a simulated reply from the same FAQs. The demo never dead-ends.
 */
export async function getBotReply(question: string, history: HistoryTurn[]): Promise<BotReply> {
  if (!aiConfigured) return simulatedReply(question);

  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, history }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { code?: string } | null;
      if (body?.code === AI_NOT_CONFIGURED) aiConfigured = false;
      throw new Error(`AI unavailable (${res.status})`);
    }
    return { ...((await res.json()) as AskResponse), source: "claude" };
  } catch (error) {
    if (aiConfigured) console.warn("Claude unavailable, using simulated reply:", error);
    return simulatedReply(question);
  }
}

/** Simulated AI: greeting rules plus the typo-tolerant FAQ matcher. */
function simulatedReply(question: string): BotReply {
  if (GREETING.test(question)) {
    return {
      action: "answer",
      reply: "Happy to help! Ask me about our services, getting started, pricing or after-hours support.",
      sourceIds: [],
      source: "simulated",
    };
  }
  const match = matchFaq(question);
  if (!match) {
    return {
      action: "handoff",
      reply: "I'm not sure I have the right answer for that one. Let me connect you with someone from our team.",
      sourceIds: [],
      source: "simulated",
    };
  }
  return { action: "answer", reply: match.faq.answer, sourceIds: [match.faq.id], source: "simulated" };
}
