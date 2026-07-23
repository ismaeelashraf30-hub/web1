import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/routes/index";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/api-docs")({
  head: () => ({
    meta: [
      { title: "API reference — agent.hub" },
      {
        name: "description",
        content:
          "REST API reference for agent.hub. Auth, projects, likes and user profile endpoints — ready to wire up to Supabase, Firebase or your own backend.",
      },
      { property: "og:title", content: "API reference — agent.hub" },
      { property: "og:description", content: "REST endpoints for agent.hub — swap the mock layer for Supabase or Firebase." },
    ],
  }),
  component: ApiDocsPage,
});

interface Endpoint {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  title: string;
  description: string;
  auth?: boolean;
  request?: string;
  response: string;
}

const SECTIONS: { title: string; blurb: string; endpoints: Endpoint[] }[] = [
  {
    title: "Authentication",
    blurb: "Session-based auth. Map directly to Supabase Auth or Firebase Auth.",
    endpoints: [
      {
        method: "POST",
        path: "/api/auth/signup",
        title: "Create account",
        description: "Registers a new user and returns a session token. In Supabase: supabase.auth.signUp().",
        request: `{
  "name": "Ada Lovelace",
  "email": "ada@company.dev",
  "password": "••••••••"
}`,
        response: `{
  "user": {
    "id": "usr_01HXYZ...",
    "name": "Ada Lovelace",
    "email": "ada@company.dev",
    "handle": "ada",
    "avatar": "AD"
  },
  "token": "eyJhbGciOi..."
}`,
      },
      {
        method: "POST",
        path: "/api/auth/signin",
        title: "Sign in",
        description: "Authenticates an existing user. Returns 401 on invalid credentials.",
        request: `{ "email": "ada@company.dev", "password": "••••••••" }`,
        response: `{ "user": { "id": "...", ... }, "token": "eyJ..." }`,
      },
      {
        method: "POST",
        path: "/api/auth/signout",
        title: "Sign out",
        description: "Invalidates the current session.",
        auth: true,
        response: `{ "ok": true }`,
      },
    ],
  },
  {
    title: "Projects",
    blurb: "Fetch, create and manage AI agents & workflows.",
    endpoints: [
      {
        method: "GET",
        path: "/api/projects",
        title: "List projects",
        description:
          "Returns paginated projects. Supports filtering by category, tags and full-text search.",
        request: `Query params:
  ?category=Agent|Workflow
  ?tags=n8n,LangChain
  ?q=support
  ?limit=20&cursor=<id>`,
        response: `{
  "items": [
    {
      "id": "p_01HXYZ...",
      "title": "Customer Support Telegram Agent",
      "description": "…",
      "category": "Agent",
      "tags": ["LangChain", "Python", "Telegram"],
      "creator": { "id": "usr_…", "name": "Ana", "handle": "anadev", "avatar": "AR" },
      "likes": 342,
      "likedByMe": false,
      "docsUrl": "https://…",
      "createdAt": "2026-06-14T12:00:00Z"
    }
  ],
  "nextCursor": "p_01HXZ..."
}`,
      },
      {
        method: "GET",
        path: "/api/projects/:id",
        title: "Get project",
        description: "Returns a single project with system prompt / workflow JSON payload.",
        response: `{
  "id": "p_01HXYZ...",
  "title": "…",
  "systemPrompt": "You are a helpful…",
  "workflowJson": null,
  ...
}`,
      },
      {
        method: "POST",
        path: "/api/projects",
        title: "Create project",
        description: "Publishes a new agent or workflow. Requires auth.",
        auth: true,
        request: `{
  "title": "Automated GitHub PR Reviewer",
  "description": "…",
  "category": "Agent",
  "tags": ["AutoGen", "TypeScript"],
  "systemPrompt": "You are a senior reviewer…",
  "workflowJson": null,
  "docsUrl": "https://github.com/…"
}`,
        response: `{ "id": "p_01HXYZ...", "createdAt": "2026-07-22T…" }`,
      },
      {
        method: "DELETE",
        path: "/api/projects/:id",
        title: "Delete project",
        description: "Removes a project. Only the creator may delete.",
        auth: true,
        response: `{ "ok": true }`,
      },
    ],
  },
  {
    title: "Likes",
    blurb: "Idempotent like / unlike endpoint powering optimistic UI.",
    endpoints: [
      {
        method: "POST",
        path: "/api/projects/:id/like",
        title: "Toggle like",
        description:
          "Toggles the like state for the authenticated user. Return the new count so clients can reconcile optimistic updates.",
        auth: true,
        response: `{ "liked": true, "likes": 343 }`,
      },
    ],
  },
  {
    title: "User profile",
    blurb: "Current user and public profile pages.",
    endpoints: [
      {
        method: "GET",
        path: "/api/me",
        title: "Current user",
        description: "Returns the authenticated user's profile.",
        auth: true,
        response: `{
  "id": "usr_01HXYZ...",
  "name": "Ada Lovelace",
  "email": "ada@company.dev",
  "handle": "ada",
  "avatar": "AD",
  "stats": { "projects": 4, "likesReceived": 812 }
}`,
      },
      {
        method: "PATCH",
        path: "/api/me",
        title: "Update profile",
        description: "Updates display name, handle or avatar.",
        auth: true,
        request: `{ "name": "Ada L.", "handle": "adalove" }`,
        response: `{ "ok": true }`,
      },
      {
        method: "GET",
        path: "/api/users/:handle",
        title: "Public profile",
        description: "Returns a public profile and their published projects.",
        response: `{
  "user": { "handle": "anadev", "name": "Ana", "avatar": "AR" },
  "projects": [ ... ]
}`,
      },
    ],
  },
];

const METHOD_STYLES: Record<Endpoint["method"], string> = {
  GET: "bg-primary/15 text-primary",
  POST: "bg-accent/20 text-accent",
  PATCH: "bg-chart-4/20 text-chart-4",
  DELETE: "bg-destructive/20 text-destructive",
};

function ApiDocsPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="border-b border-border/60 bg-hero-gradient">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="font-mono text-xs uppercase tracking-wider text-primary">Developer docs</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-5xl">
            <span className="text-gradient">REST API</span> reference
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Every screen in agent.hub is powered by the endpoints below. Swap the local mock layer
            for Supabase, Firebase or your own backend — the contract stays identical.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-md border border-border/60 bg-card/60 px-3 py-1 font-mono text-xs">
              base https://api.agent.hub/v1
            </span>
            <span className="rounded-md border border-border/60 bg-card/60 px-3 py-1 font-mono text-xs">
              auth Bearer &lt;token&gt;
            </span>
            <span className="rounded-md border border-border/60 bg-card/60 px-3 py-1 font-mono text-xs">
              content-type application/json
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1">
            {SECTIONS.map((s) => (
              <a
                key={s.title}
                href={`#${s.title.toLowerCase().replace(/\s+/g, "-")}`}
                className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              >
                {s.title}
              </a>
            ))}
          </nav>
        </aside>

        <main className="space-y-12">
          {SECTIONS.map((s) => (
            <section key={s.title} id={s.title.toLowerCase().replace(/\s+/g, "-")}>
              <h2 className="text-2xl font-bold">{s.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>

              <div className="mt-6 space-y-6">
                {s.endpoints.map((e) => (
                  <div
                    key={e.path + e.method}
                    className="overflow-hidden rounded-xl border border-border/60 bg-card/60 backdrop-blur"
                  >
                    <div className="flex flex-wrap items-center gap-3 border-b border-border/60 px-5 py-3">
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 font-mono text-[11px] font-bold",
                          METHOD_STYLES[e.method]
                        )}
                      >
                        {e.method}
                      </span>
                      <code className="font-mono text-sm text-foreground">{e.path}</code>
                      {e.auth && (
                        <span className="ml-auto rounded-md border border-border/60 bg-secondary/50 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                          🔒 auth required
                        </span>
                      )}
                    </div>
                    <div className="space-y-4 p-5">
                      <div>
                        <p className="text-sm font-semibold">{e.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>
                      </div>

                      {e.request && (
                        <CodeBlock label={e.method === "GET" ? "Request" : "Request body"}>
                          {e.request}
                        </CodeBlock>
                      )}
                      <CodeBlock label="Response 200">{e.response}</CodeBlock>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6 backdrop-blur">
            <h3 className="text-lg font-bold">Wiring up Supabase</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Create <code className="font-mono text-primary">projects</code>,{" "}
              <code className="font-mono text-primary">likes</code> and{" "}
              <code className="font-mono text-primary">profiles</code> tables. Enable RLS with
              policies scoped to <code className="font-mono">auth.uid()</code>. Then replace the
              functions in{" "}
              <code className="font-mono text-primary">src/lib/store.tsx</code> with calls to{" "}
              <code className="font-mono text-primary">supabase.from(...)</code>. The contract above
              already matches Supabase's row shape.
            </p>
          </section>
        </main>
      </div>

      <Footer />
    </div>
  );
}

function CodeBlock({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-4 font-mono text-xs leading-relaxed text-foreground">
        {children}
      </pre>
    </div>
  );
}
