import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { handleAsk } from "./server/claude.js";

/**
 * Serves POST /api/ask during `npm run dev` with the same handler the
 * Vercel function uses, so local and deployed behaviour match.
 */
function localApi(): Plugin {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api/ask", async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const request = new Request("http://localhost/api/ask", {
          method: req.method,
          headers: { "content-type": "application/json" },
          body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
        });
        const response = await handleAsk(request);
        res.statusCode = response.status;
        res.setHeader("content-type", "application/json");
        res.end(await response.text());
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Make ANTHROPIC_API_KEY from .env.local visible to the dev-server handler.
  Object.assign(process.env, loadEnv(mode, process.cwd(), "ANTHROPIC_"));
  return { plugins: [react(), tailwindcss(), localApi()] };
});
