/** Contract between the chat UI and POST /api/ask. */

export interface HistoryTurn {
  role: "user" | "assistant";
  text: string;
}

export interface AskRequest {
  question: string;
  history: HistoryTurn[];
}

export interface AskResponse {
  /** "handoff" means the bot could not help and a person should take over. */
  action: "answer" | "handoff";
  reply: string;
  /** FAQ ids the answer was grounded in. */
  sourceIds: string[];
}

export const MAX_QUESTION_LENGTH = 500;
export const MAX_HISTORY_TURNS = 8;
