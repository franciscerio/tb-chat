import { Bot, CheckCheck, Sparkles } from "lucide-react";
import { KNOWLEDGE_BASE } from "../../shared/knowledge";
import { AGENT_NAME, type Message } from "../hooks/useChat";
import { Avatar } from "./Avatar";

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const topicOf = (id: string) => KNOWLEDGE_BASE.find((f) => f.id === id)?.topic ?? id;

export function MessageBubble({ message, showAvatar }: { message: Message; showAvatar: boolean }) {
  const time = timeFormat.format(message.at);

  if (message.role === "system") {
    return (
      <div className="message-in my-2 flex justify-center">
        <span className="rounded-full bg-navy-100 px-3 py-1 text-center text-xs font-medium text-navy/80">{message.text}</span>
      </div>
    );
  }

  if (message.role === "user") {
    return (
      <div className="message-in flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-navy px-3.5 py-2 text-[15px] leading-relaxed text-white shadow-sm sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
          <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-white/60">
            {time}
            <CheckCheck
              size={14}
              className={message.status === "read" ? "text-brand" : "text-white/50"}
              aria-label={message.status === "read" ? "Read" : "Sent"}
            />
          </div>
        </div>
      </div>
    );
  }

  // Bot or human agent
  const isAgent = message.role === "agent";
  return (
    <div className="message-in flex items-end gap-2">
      <div className="w-7 shrink-0">{showAvatar && <Avatar role={message.role === "agent" ? "agent" : "bot"} size="sm" />}</div>
      <div
        className={`max-w-[85%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2 text-[15px] leading-relaxed text-ink shadow-sm sm:max-w-[75%] ${
          isAgent ? "border-l-4 border-brand" : ""
        }`}
      >
        {isAgent && <p className="mb-0.5 text-xs font-semibold text-brand-600">{AGENT_NAME} · Client Success</p>}
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <div className="mt-1.5 flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-[11px] text-navy/50">
          {message.sourceIds?.map((id) => (
            <span key={id} className="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-600">
              {topicOf(id)}
            </span>
          ))}
          {message.source === "claude" && (
            <span className="flex items-center gap-0.5" title="Answered by Claude from the knowledge base">
              <Sparkles size={11} /> AI
            </span>
          )}
          {message.source === "simulated" && (
            <span className="flex items-center gap-0.5" title="Simulated AI: answer matched from the FAQ without calling a language model">
              <Bot size={11} /> Simulated AI
            </span>
          )}
          <span>{time}</span>
        </div>
      </div>
    </div>
  );
}
