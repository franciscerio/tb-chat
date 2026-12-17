import { Avatar } from "./Avatar";

export function TypingIndicator() {
  return (
    <div className="message-in flex items-end gap-2" role="status" aria-label="Assistant is typing">
      <Avatar role="bot" size="sm" />
      <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 shadow-sm">
        {[0, 150, 300].map((delay) => (
          <span key={delay} className="typing-dot h-2 w-2 rounded-full bg-navy/50" style={{ animationDelay: `${delay}ms` }} />
        ))}
      </div>
    </div>
  );
}
