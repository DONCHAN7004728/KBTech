import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Serves the Vercel Function in /api during `vite dev` so the chatbot works locally
// exactly like it does once deployed.
function devApiRoutes() {
  return {
    name: "kanan-biotech-pvt-ltd-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/chat", async (req, res) => {
        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const request = new Request(`http://localhost${req.originalUrl}`, {
            method: req.method,
            headers: req.headers,
            body: req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.concat(chunks),
          });
          const { POST } = await server.ssrLoadModule("/api/chat.js");
          const response = await POST(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          if (!response.body) return res.end();
          const reader = response.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            res.write(value);
          }
          res.end();
        } catch (error) {
          console.error("[api/chat]", error);
          res.statusCode = 500;
          res.end("The assistant is unavailable right now.");
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
    plugins: [react(), tailwindcss(), devApiRoutes()],
    server: { allowedHosts: true },
  };
});
