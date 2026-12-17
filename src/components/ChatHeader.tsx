import { RotateCcw } from "lucide-react";
import { AGENT_NAME, type Mode } from "../hooks/useChat";
import { Avatar } from "./Avatar";

interface Props {
  mode: Mode;
  isTyping: boolean;
  onReset: () => void;
}

export function ChatHeader({ mode, isTyping, onReset }: Props) {
  const withAgent = mode === "agent";
  const status = isTyping
    ? "typing…"
    : withAgent
      ? "Client Success · human agent"
      : mode === "waiting"
        ? "Connecting you to the team…"
        : "AI assistant · replies instantly";

  return (
    <header className="flex items-center gap-3 bg-navy px-4 py-3 text-white pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="relative">
        <Avatar role={withAgent ? "agent" : "bot"} />
        <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-navy" />
      </div>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-semibold leading-tight">
          {withAgent ? `${AGENT_NAME} · Talent Bridging` : "Talent Bridging Support"}
        </h1>
        <p className={`truncate text-xs ${isTyping ? "text-brand" : "text-white/70"}`} aria-live="polite">
          {status}
        </p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
        aria-label="Start a new chat"
        title="Start a new chat"
      >
        <RotateCcw size={18} />
      </button>
    </header>
  );
}
