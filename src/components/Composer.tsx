import { useState, type FormEvent } from "react";
import { SendHorizontal } from "lucide-react";
import { MAX_QUESTION_LENGTH } from "../../shared/api";

interface Props {
  disabled: boolean;
  placeholder: string;
  onSend: (text: string) => void;
}

export function Composer({ disabled, placeholder, onSend }: Props) {
  const [text, setText] = useState("");
  const canSend = !disabled && text.trim().length > 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    onSend(text);
    setText("");
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-2 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <label htmlFor="composer" className="sr-only">
        Type a message
      </label>
      <input
        id="composer"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_QUESTION_LENGTH}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="send"
        className="min-w-0 flex-1 rounded-full border border-navy/10 bg-white px-4 py-2.5 text-[15px] shadow-sm outline-none transition placeholder:text-navy/40 focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      <button
        type="submit"
        disabled={!canSend}
        aria-label="Send message"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white shadow-sm transition hover:bg-brand-600 disabled:bg-navy/20 disabled:shadow-none"
      >
        <SendHorizontal size={19} />
      </button>
    </form>
  );
}
