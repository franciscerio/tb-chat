import { CalendarClock, Headset, MessageCircle, Sparkles } from "lucide-react";
import { KNOWLEDGE_BASE } from "../../shared/knowledge";

/** Desktop-only context panel: brand, how the flow works, and what the bot knows. */
export function SidePanel({ onAsk }: { onAsk: (question: string) => void }) {
  const steps = [
    { icon: MessageCircle, title: "Ask anything", text: "Type a question or tap a topic below." },
    { icon: Sparkles, title: "Instant AI answers", text: "Replies come only from our approved FAQ, so it never guesses." },
    { icon: Headset, title: "Real people, real support", text: "If the bot can't help, our team takes over with full context." },
  ];

  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex xl:p-14">
      <span className="brand-stripes top-0 right-0" aria-hidden />

      <div className="relative">
        <p className="font-display text-2xl leading-none font-bold tracking-tight lowercase">
          talent <span className="text-sm font-semibold text-brand normal-case">Bridging</span>
        </p>

        <p className="mt-14 font-display text-xs font-semibold tracking-[0.18em] text-brand uppercase">Support centre</p>
        <h2 className="mt-3 max-w-lg text-5xl leading-[1.05] font-bold xl:text-6xl">
          Outsource
          <br />
          Simplified
        </h2>
        <p className="mt-5 max-w-md font-display text-lg text-white/80">Global talent. Real support. Answers in seconds.</p>

        <ol className="mt-10 max-w-md space-y-5">
          {steps.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white">
                <Icon size={20} />
              </span>
              <div>
                <p className="font-display text-sm font-semibold tracking-wide uppercase">{title}</p>
                <p className="text-sm text-white/65">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative mt-10">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.18em] text-white/50 uppercase">Want to know more?</p>
        <div className="flex flex-wrap gap-2">
          {KNOWLEDGE_BASE.map((faq) => (
            <button
              key={faq.id}
              type="button"
              onClick={() => onAsk(faq.question)}
              className="rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white/90 transition hover:border-brand hover:bg-brand hover:text-white"
            >
              {faq.topic}
            </button>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-xs text-white/45">
          <CalendarClock size={14} /> Prototype · FAQ from talentbridging.com · human agent is simulated
        </p>
      </div>
    </aside>
  );
}
