import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Serves the Vercel functions in /api during `npm run dev`, so the GitHub
 * proxy and contact form work locally without needing `vercel dev`.
 */
function apiDevPlugin(): Plugin {
  const routes: Record<string, string> = {
    "/api/github": "/api/github.ts",
    "/api/contact": "/api/contact.ts",
  };

  return {
    name: "portfolio-api-dev",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? "").split("?")[0];
        const modulePath = routes[pathname];
        if (!modulePath) return next();

        const run = async () => {
          try {
            const mod = (await server.ssrLoadModule(modulePath)) as Record<string, unknown>;
            const method = (req.method ?? "GET").toUpperCase();
            const handler = mod[method];
            if (typeof handler !== "function") {
              res.statusCode = 405;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Method not allowed" }));
              return;
            }

            const headers = new Headers();
            for (const [key, value] of Object.entries(req.headers)) {
              if (typeof value === "string") headers.set(key, value);
              else if (Array.isArray(value)) headers.set(key, value.join(", "));
            }

            let body: Uint8Array<ArrayBuffer> | undefined;
            if (method !== "GET" && method !== "HEAD") {
              const chunks: Buffer[] = [];
              for await (const chunk of req) {
                chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
              }
              const buffer = Buffer.concat(chunks);
              if (buffer.length > 0) body = new Uint8Array(buffer);
            }

            const host = req.headers.host ?? "localhost";
            const request = new Request(`http://${host}${req.url ?? pathname}`, {
              method,
              headers,
              body,
            });
            const response = await (handler as (request: Request) => Promise<Response>)(
              request,
            );

            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(Buffer.from(await response.arrayBuffer()));
          } catch {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Local API error" }));
          }
        };

        void run();
      });
    },
  };
}

// Relative base so the built site works from a domain root (Vercel/Netlify)
// as well as from a GitHub Pages project sub-path.
export default defineConfig(({ mode }) => {
  // Expose non-VITE_ vars (RESEND_API_KEY, CONTACT_TO, GITHUB_TOKEN) to the
  // local API middleware. In production Vercel injects them automatically.
  const env = loadEnv(mode, process.cwd(), "");
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }

  return {
    base: "./",
    plugins: [react(), tailwindcss(), apiDevPlugin()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  };
});
