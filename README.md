# Talent Bridging · WhatsApp-style AI Support Bot

A responsive chat prototype that answers customer FAQs from a small knowledge base using **Claude**, and hands off to a human whenever it can't help.

**Demo:** _add your Vercel link here_

## User flow

1. The customer opens the chat and either taps a suggested question or types their own.
2. **Claude** answers using only the 5-item knowledge base (taken from the FAQ on talentbridging.com). Each answer shows which topic it came from (e.g. `Pricing`) and an `AI` badge.
3. After an answer, the customer can tap **That helped** or **Talk to a person**.
4. If the question isn't covered (e.g. "Can you help with my visa?"), the customer asks for a person, or they sound upset, the bot **hands off**: an in-chat form collects name and email, a ticket is created, and a (simulated) agent joins with the customer's question as context.

## Key decisions

| Decision | Why |
|---|---|
| **Claude grounded in the knowledge base**, with JSON output: `{ action: "answer" \| "handoff", reply, sourceIds }` | Claude can rephrase answers naturally and understand any wording, but it isn't allowed to invent prices or policies. "Handoff" is a structured decision, not a guess from the text. |
| **Simulated AI mode** (Fuse.js typo-tolerant keyword matcher) | With no API key, or if Claude is down or slow, the bot still answers from the same FAQs. These replies are labelled `Simulated AI`, as the brief allows. When no key is set, the browser detects it on the first message and skips the API from then on. |
| **API key only on the server** (`/api/ask` serverless function) | The key never reaches the browser. |
| **One knowledge source** (`shared/knowledge.ts`) | The AI prompt, the simulated-mode matcher and the UI all read the same FAQs, so they can't drift apart. |
| **Mobile-first layout** | Full-screen chat on phones; on desktop, a chat card beside a brand panel. Includes safe-area insets, `100dvh` height, and accessible labels. |
| **Styled from talentbridging.com:** Poppins headings, Montserrat body text, navy `#1c234b`, orange `#e86b32`, pill buttons, and the diagonal stripe motif | It feels like part of the company's site while still being its own chat interface, not a copy of WhatsApp. |
| **Real FAQ content** (5 of the 10 FAQs on the website) | Answers are true to the company, and anything else, such as data security, is correctly handed to a person. |
| **Chat history in localStorage** | A page refresh doesn't lose the conversation. The ↻ button starts a new chat. |

## Run locally

Requires Node 20+.

```bash
npm install
cp .env.example .env.local     # then add your ANTHROPIC_API_KEY
npm run dev                    # http://localhost:5173
```

Without a key, the app runs in **simulated AI mode**, so everything still works at no cost. Add a key at any time to switch to live Claude replies, with no code changes needed.

## Deploy (Vercel)

1. Push to GitHub and import the repo in Vercel (it detects Vite automatically).
2. Add the `ANTHROPIC_API_KEY` environment variable.
3. Deploy. `api/ask.ts` becomes the serverless function.

The `ANTHROPIC_API_KEY` is optional: without it, the deployed demo runs in simulated AI mode.

## Project structure

```
shared/knowledge.ts      the 5 FAQs from talentbridging.com (single source of truth)
shared/api.ts            request/response contract for /api/ask
server/claude.ts         Claude call, system prompt, JSON schema, validation
api/ask.ts               Vercel function wrapper
src/lib/bot.ts           Claude when configured, simulated fallback, handoff detection
src/lib/matcher.ts       typo-tolerant FAQ matcher (simulated AI)
src/hooks/useChat.ts     conversation state machine: bot → handoff → waiting → agent
src/components/          header, bubbles, typing indicator, quick replies, handoff form, composer
```

## AI usage

- **Built with:** Claude Code (Claude Opus 5.5) for scaffolding, UI components and testing, with my direction on product decisions and review.
- **In the product:** Claude API (`claude-opus-5-5`, low effort for fast replies) with structured JSON output. Server-side refusal fallbacks are enabled, so a declined request is retried on a fallback model automatically.

## What I'd improve next

1. **Real WhatsApp channel:** connect the same `/api/ask` handler to the WhatsApp Business Cloud API webhook.
2. **Real handoff:** create tickets in a helpdesk (e.g. Zendesk, HubSpot) and stream agent replies back.
3. **Knowledge base admin:** let the team edit FAQs without a deploy, and log unanswered questions to find gaps.
4. **Streaming replies and evals:** stream tokens for faster perceived responses, and add a small test set that checks answer accuracy and handoff decisions.
5. **Analytics:** resolution rate, handoff rate and "That helped" rate.

> Prototype: FAQ answers come from talentbridging.com; the human agent and ticket are simulated.
