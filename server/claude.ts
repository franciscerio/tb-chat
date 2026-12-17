import Anthropic from "@anthropic-ai/sdk";
import { KNOWLEDGE_BASE } from "../shared/knowledge.js";
import {
  AI_NOT_CONFIGURED,
  MAX_HISTORY_TURNS,
  MAX_QUESTION_LENGTH,
  type AskRequest,
  type AskResponse,
} from "../shared/api.js";

const MODEL = "claude-opus-5-5";

const SYSTEM_PROMPT = `You are the WhatsApp support assistant for Talent Bridging, a company that builds dedicated remote teams for growing businesses.

Answer ONLY from the knowledge base below. It is your single source of truth.

<knowledge_base>
${KNOWLEDGE_BASE.map((f) => `<faq id="${f.id}">\nQ: ${f.question}\nA: ${f.answer}\n</faq>`).join("\n")}
</knowledge_base>

How to reply:
- Write like a friendly support agent on WhatsApp: warm, plain words, 1–3 short sentences, under 70 words. No markdown headings or lists.
- If the knowledge base answers the question (even if worded differently), set action "answer", rephrase the answer for this customer, and list the faq ids you used in sourceIds.
- Greetings, thanks and small talk: action "answer", reply briefly and offer help, sourceIds empty.
- Set action "handoff" when the knowledge base does not cover the question, when the customer asks for a person, or when they are upset or describe an account-specific problem (invoices, contracts, a specific team member). In the reply, say briefly that you'll connect them with the team. Never guess or invent details such as prices, dates or policies.`;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    action: { type: "string", enum: ["answer", "handoff"] },
    reply: { type: "string" },
    sourceIds: {
      type: "array",
      items: { type: "string", enum: KNOWLEDGE_BASE.map((f) => f.id) },
    },
  },
  required: ["action", "reply", "sourceIds"],
  additionalProperties: false,
} as const;

let client: Anthropic | undefined;
function getClient(): Anthropic {
  // Reads ANTHROPIC_API_KEY (or an `ant auth login` profile) from the environment.
  client ??= new Anthropic({ timeout: 20_000, maxRetries: 1 });
  return client;
}

/** Ask Claude to answer from the knowledge base, or decide to hand off. */
export async function askClaude({ question, history }: AskRequest): Promise<AskResponse> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    ...history.map((turn) => ({ role: turn.role, content: turn.text })),
    { role: "user", content: question },
  ];

  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 2048, // replies are deliberately short
    system: SYSTEM_PROMPT,
    messages,
    output_config: {
      effort: "low", // simple grounded chat: fast and cheap
      format: { type: "json_schema", schema: RESPONSE_SCHEMA },
    },
    // If the model declines, the API retries on a fallback model in the same call.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

  if (response.stop_reason === "refusal") {
    return {
      action: "handoff",
      reply: "Let me connect you with someone from our team who can help with that.",
      sourceIds: [],
    };
  }

  const text = response.content.find((block) => block.type === "text");
  if (!text || text.type !== "text") throw new Error("Claude returned no text");
  return parseAskResponse(JSON.parse(text.text));
}

function parseAskResponse(value: unknown): AskResponse {
  const v = value as Partial<AskResponse>;
  if (
    (v.action !== "answer" && v.action !== "handoff") ||
    typeof v.reply !== "string" ||
    !Array.isArray(v.sourceIds)
  ) {
    throw new Error("Claude response did not match the schema");
  }
  const knownIds = new Set(KNOWLEDGE_BASE.map((f) => f.id));
  return {
    action: v.action,
    reply: v.reply.trim(),
    sourceIds: v.sourceIds.filter((id): id is string => knownIds.has(id)),
  };
}

/** Validates the request body; returns null when it is malformed. */
function readAskRequest(body: unknown): AskRequest | null {
  const b = body as Partial<AskRequest> | null;
  if (!b || typeof b.question !== "string") return null;
  const question = b.question.trim().slice(0, MAX_QUESTION_LENGTH);
  if (!question) return null;

  const history = (Array.isArray(b.history) ? b.history : [])
    .filter(
      (t) =>
        (t?.role === "user" || t?.role === "assistant") &&
        typeof t.text === "string" &&
        t.text.trim() !== "",
    )
    .slice(-MAX_HISTORY_TURNS)
    .map((t) => ({ role: t.role, text: t.text.slice(0, MAX_QUESTION_LENGTH * 2) }));

  // The Messages API requires the conversation to start with a user turn.
  while (history.length && history[0].role !== "user") history.shift();
  return { question, history };
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });

/** Web-standard handler shared by the Vercel function and the Vite dev server. */
export async function handleAsk(request: Request): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  const ask = readAskRequest(body);
  if (!ask) return json({ error: "A question is required" }, 400);

  // No key configured: tell the browser once, so it switches to simulated mode for the session.
  if (!process.env.ANTHROPIC_API_KEY) {
    return json({ error: "AI not configured", code: AI_NOT_CONFIGURED }, 503);
  }

  try {
    return json(await askClaude(ask));
  } catch (error) {
    // The browser falls back to simulated replies on any non-200 response.
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("[ask] No valid Anthropic credentials");
    } else if (error instanceof Anthropic.RateLimitError) {
      console.error("[ask] Rate limited");
    } else if (error instanceof Anthropic.APIError) {
      console.error(`[ask] API error ${error.status}: ${error.message}`);
    } else {
      console.error("[ask]", error);
    }
    return json({ error: "AI unavailable" }, 503);
  }
}
