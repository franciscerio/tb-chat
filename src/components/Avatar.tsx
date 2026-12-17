import type { Role } from "../hooks/useChat";
import { AGENT_NAME } from "../hooks/useChat";

/** Brand mark for the bot, initial for the human agent. */
export function Avatar({ role, size = "md" }: { role: Extract<Role, "bot" | "agent">; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-7 w-7 text-[11px]" : "h-10 w-10 text-sm";
  if (role === "agent") {
    return (
      <div className={`${dims} grid shrink-0 place-items-center rounded-full bg-brand font-semibold text-white`} aria-hidden>
        {AGENT_NAME[0]}
      </div>
    );
  }
  return (
    <div className={`${dims} grid shrink-0 place-items-center rounded-full bg-navy font-bold text-white`} aria-hidden>
      <span>
        T<span className="text-brand">B</span>
      </span>
    </div>
  );
}
