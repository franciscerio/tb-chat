import { Headset, ThumbsUp } from "lucide-react";

interface Props {
  suggestions: string[];
  showFeedback: boolean;
  onPick: (question: string) => void;
  onHelpful: () => void;
  onHuman: () => void;
}

/** Tappable chips above the composer: feedback after an answer, then next questions. */
export function QuickReplies({ suggestions, showFeedback, onPick, onHelpful, onHuman }: Props) {
  const chip =
    "max-w-full rounded-full border px-3 py-1.5 text-left text-[13px] leading-snug font-medium transition focus-visible:outline-2 focus-visible:outline-brand";

  // Chips wrap onto new lines so every question is visible and clickable without sideways scrolling.
  return (
    <div className="flex flex-wrap gap-1.5 px-3 pt-2.5 pb-1 sm:gap-2" aria-label="Quick replies">
      {showFeedback && (
        <>
          <button type="button" onClick={onHelpful} className={`${chip} flex items-center gap-1.5 border-emerald-600/30 bg-emerald-50 text-emerald-700 hover:bg-emerald-100`}>
            <ThumbsUp size={14} /> That helped
          </button>
          <button type="button" onClick={onHuman} className={`${chip} flex items-center gap-1.5 border-brand/40 bg-brand-50 text-brand-600 hover:bg-brand/15`}>
            <Headset size={14} /> Talk to a person
          </button>
        </>
      )}
      {suggestions.map((q) => (
        <button key={q} type="button" onClick={() => onPick(q)} className={`${chip} border-navy/15 bg-white text-navy hover:border-navy/40`}>
          {q}
        </button>
      ))}
    </div>
  );
}
