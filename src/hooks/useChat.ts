import { useCallback, useEffect, useRef, useState } from "react";
import type { HistoryTurn } from "../../shared/api";
import { SUGGESTED_QUESTIONS } from "../../shared/knowledge";
import { getBotReply, wantsHuman, type ReplySource } from "../lib/bot";

export type Role = "user" | "bot" | "agent" | "system";

export interface Message {
  id: string;
  role: Role;
  text: string;
  at: number;
  /** User messages: "read" once the bot has replied. */
  status?: "sent" | "read";
  /** Bot messages: who produced the reply and which FAQs it used. */
  source?: ReplySource;
  sourceIds?: string[];
  /** Renders the handoff form inside the conversation. */
  handoff?: "open" | "submitted" | "cancelled";
}

/** bot → (handoff form) → waiting in queue → human agent has joined */
export type Mode = "bot" | "handoff" | "waiting" | "agent";

export interface Ticket {
  id: string;
  name: string;
  email: string;
  topic: string;
}

interface ChatState {
  messages: Message[];
  mode: Mode;
  ticket: Ticket | null;
}

export const AGENT_NAME = "Maria";
const STORAGE_KEY = "tb-support-chat-v1";
const AGENT_JOIN_DELAY_MS = 2500;

const makeId = () => Math.random().toString(36).slice(2, 10);
const message = (role: Role, text: string, extra: Partial<Message> = {}): Message => ({
  id: makeId(),
  role,
  text,
  at: Date.now(),
  ...extra,
});

function initialState(): ChatState {
  return {
    mode: "bot",
    ticket: null,
    messages: [
      message(
        "bot",
        "Hi there 👋 I'm the Talent Bridging assistant. Ask me anything about working with us, or tap a question below.",
      ),
    ],
  };
}

function loadState(): ChatState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as ChatState;
  } catch {
    /* corrupted storage: start fresh */
  }
  return initialState();
}

/** The conversation as the API sees it: only user and bot text. */
function toHistory(messages: Message[]): HistoryTurn[] {
  return messages
    .filter((m) => (m.role === "user" || m.role === "bot") && !m.handoff)
    .map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: m.text }));
}

export function useChat() {
  const [state, setState] = useState<ChatState>(loadState);
  const [isTyping, setIsTyping] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const push = useCallback((...added: Message[]) => {
    setState((s) => ({ ...s, messages: [...s.messages, ...added] }));
  }, []);

  const markRead = useCallback(() => {
    setState((s) => ({
      ...s,
      messages: s.messages.map((m) => (m.role === "user" ? { ...m, status: "read" } : m)),
    }));
  }, []);

  const openHandoff = useCallback((intro: string) => {
    setState((s) => ({
      ...s,
      mode: "handoff",
      messages: [...s.messages, message("bot", intro), message("bot", "", { handoff: "open" })],
    }));
  }, []);

  // A person "joins" a moment after the ticket is created (also after a refresh).
  useEffect(() => {
    if (state.mode !== "waiting" || !state.ticket) return;
    const { name, email, topic } = state.ticket;
    const timer = setTimeout(() => {
      setState((s) => ({
        ...s,
        mode: "agent",
        messages: [
          ...s.messages,
          message("system", `${AGENT_NAME} from Client Success joined the chat`),
          message(
            "agent",
            `Hi ${name.split(" ")[0]}, I'm ${AGENT_NAME}. I've read your question about "${topic}" and I'm picking it up from here. I'll also send a summary to ${email}.`,
          ),
        ],
      }));
    }, AGENT_JOIN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.mode, state.ticket]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || isTyping) return;
      const { mode, messages } = stateRef.current;
      push(message("user", text, { status: "sent" }));

      // Once a person is involved the bot stays out of the way.
      if (mode === "waiting" || mode === "agent") {
        setTimeout(() => {
          markRead();
          if (mode === "agent") {
            push(message("agent", "Thanks, I've added that to your ticket and will cover it in my reply."));
          }
        }, 900);
        return;
      }

      if (wantsHuman(text)) {
        markRead();
        openHandoff("Of course, I'll connect you with someone from our team.");
        return;
      }

      setIsTyping(true);
      const reply = await getBotReply(text, toHistory(messages));
      setIsTyping(false);
      markRead();

      if (reply.action === "handoff") {
        openHandoff(reply.reply);
      } else {
        push(message("bot", reply.reply, { source: reply.source, sourceIds: reply.sourceIds }));
      }
    },
    [isTyping, push, markRead, openHandoff],
  );

  const setHandoffStatus = (status: "submitted" | "cancelled") => (messages: Message[]) =>
    messages.map((m) => (m.handoff === "open" ? { ...m, handoff: status } : m));

  const submitHandoff = useCallback((name: string, email: string) => {
    setState((s) => {
      const lastQuestion =
        [...s.messages].reverse().find((m) => m.role === "user" && !wantsHuman(m.text))?.text ?? "your enquiry";
      const ticket: Ticket = {
        id: `TB-${Math.floor(1000 + Math.random() * 9000)}`,
        name,
        email,
        topic: lastQuestion.length > 60 ? `${lastQuestion.slice(0, 57)}…` : lastQuestion,
      };
      return {
        mode: "waiting",
        ticket,
        messages: [
          ...setHandoffStatus("submitted")(s.messages),
          message("system", `Ticket ${ticket.id} created · You're next in line`),
        ],
      };
    });
  }, []);

  const cancelHandoff = useCallback(() => {
    setState((s) => ({
      ...s,
      mode: "bot",
      messages: [
        ...setHandoffStatus("cancelled")(s.messages),
        message("bot", "No problem. I'm still here if you have another question."),
      ],
    }));
  }, []);

  const acknowledgeHelpful = useCallback(() => {
    push(message("user", "That helped, thanks!", { status: "read" }));
    push(message("bot", "Glad I could help! Anything else you'd like to know?"));
  }, [push]);

  const reset = useCallback(() => {
    setIsTyping(false);
    setState(initialState());
  }, []);

  /** Compare questions ignoring case and punctuation, so typed questions also hide their chip. */
  const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const askedQuestions = new Set(state.messages.filter((m) => m.role === "user").map((m) => normalize(m.text)));
  const lastMessage = state.messages[state.messages.length - 1];
  /** Offer feedback buttons right after a grounded bot answer. */
  const canGiveFeedback =
    state.mode === "bot" && !isTyping && lastMessage?.role === "bot" && !!lastMessage.sourceIds?.length;

  return {
    ...state,
    isTyping,
    canGiveFeedback,
    /** Unasked questions; trimmed to 2 next to the feedback chips so the row stays compact on phones. */
    suggestions: SUGGESTED_QUESTIONS.filter((q) => !askedQuestions.has(normalize(q))).slice(0, canGiveFeedback ? 2 : undefined),
    send,
    submitHandoff,
    cancelHandoff,
    acknowledgeHelpful,
    requestHuman: () => send("I'd like to talk to a person"),
    reset,
  };
}
