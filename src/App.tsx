import { useEffect, useRef } from "react";
import { ChatHeader } from "./components/ChatHeader";
import { Composer } from "./components/Composer";
import { HandoffCard } from "./components/HandoffCard";
import { MessageBubble } from "./components/MessageBubble";
import { QuickReplies } from "./components/QuickReplies";
import { SidePanel } from "./components/SidePanel";
import { TypingIndicator } from "./components/TypingIndicator";
import { useChat } from "./hooks/useChat";

export default function App() {
  const chat = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chat.messages.length, chat.isTyping]);

  const showQuickReplies = chat.mode === "bot" && !chat.isTyping;

  return (
    <div className="h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,520px)] xl:grid-cols-[minmax(0,1fr)_560px]">
      <SidePanel onAsk={chat.send} />

      <main className="flex h-dvh items-stretch justify-center lg:p-8 lg:pl-0 xl:p-10 xl:pl-0">
        <section
          className="flex h-full w-full flex-col overflow-hidden bg-white sm:max-w-xl sm:border-x sm:border-navy/10 lg:max-w-none lg:rounded-3xl lg:border lg:shadow-xl"
          aria-label="Support chat"
        >
          <ChatHeader mode={chat.mode} isTyping={chat.isTyping} onReset={chat.reset} />

          <div ref={scrollRef} className="chat-backdrop flex-1 space-y-2 overflow-y-auto px-3 py-4 sm:px-4" aria-live="polite">
            <p className="mb-3 text-center text-[11px] font-medium tracking-wide text-navy/40 uppercase">Today</p>
            {chat.messages.map((message, i) => {
              if (message.handoff) {
                return (
                  <HandoffCard key={message.id} status={message.handoff} onSubmit={chat.submitHandoff} onCancel={chat.cancelHandoff} />
                );
              }
              // Show the avatar only on the last bubble of a run from the same sender.
              const next = chat.messages[i + 1];
              const showAvatar = !next || next.role !== message.role || !!next.handoff;
              return <MessageBubble key={message.id} message={message} showAvatar={showAvatar} />;
            })}
            {chat.isTyping && <TypingIndicator />}
          </div>

          <div className="border-t border-navy/10 bg-canvas">
            {showQuickReplies && (
              <QuickReplies
                suggestions={chat.suggestions}
                showFeedback={chat.canGiveFeedback}
                onPick={chat.send}
                onHelpful={chat.acknowledgeHelpful}
                onHuman={chat.requestHuman}
              />
            )}
            <Composer
              disabled={chat.isTyping || chat.mode === "handoff"}
              placeholder={chat.mode === "handoff" ? "Fill in the form above to continue" : chat.mode === "bot" ? "Ask a question…" : "Message the team…"}
              onSend={chat.send}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
