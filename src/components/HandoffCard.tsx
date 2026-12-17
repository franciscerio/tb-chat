import { useState, type FormEvent } from "react";
import { CheckCircle2, Headset } from "lucide-react";
import type { Message } from "../hooks/useChat";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Props {
  status: NonNullable<Message["handoff"]>;
  onSubmit: (name: string, email: string) => void;
  onCancel: () => void;
}

/** In-chat form that collects contact details before a person takes over. */
export function HandoffCard({ status, onSubmit, onCancel }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (status !== "open") {
    return (
      <div className="message-in flex justify-center">
        <span className="flex items-center gap-1.5 text-xs text-navy/60">
          {status === "submitted" ? (
            <>
              <CheckCircle2 size={14} className="text-emerald-600" /> Details sent to the team
            </>
          ) : (
            "Handoff cancelled"
          )}
        </span>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setError("Please tell us your name.");
    if (!EMAIL_PATTERN.test(email.trim())) return setError("Please enter a valid email address.");
    onSubmit(name.trim(), email.trim());
  };

  const inputClass =
    "w-full rounded-xl border border-navy/15 bg-white px-3 py-2 text-[15px] outline-none transition placeholder:text-navy/40 focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="message-in mx-auto w-full max-w-sm rounded-2xl border border-brand/30 bg-white p-4 shadow-md"
      aria-labelledby="handoff-title"
    >
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand">
          <Headset size={18} />
        </span>
        <div>
          <h2 id="handoff-title" className="text-base font-semibold text-navy">Talk to our team</h2>
          <p className="text-xs text-navy/60">Usually replies in under 5 minutes</p>
        </div>
      </div>

      <div className="space-y-2.5">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-navy/70">Your name</span>
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Alex Johnson" autoFocus />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-navy/70">Email</span>
          <input
            className={inputClass}
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="alex@company.com"
          />
        </label>
        {error && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-full px-3 py-2.5 text-sm font-medium text-navy/70 transition hover:bg-navy-100"
        >
          Not now
        </button>
        <button type="submit" className="flex-[2] rounded-full bg-brand px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600">
          Connect me
        </button>
      </div>
    </form>
  );
}
