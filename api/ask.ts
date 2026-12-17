// Vercel serverless function: POST /api/ask
import { handleAsk } from "../server/claude.js";

export function POST(request: Request): Promise<Response> {
  return handleAsk(request);
}
