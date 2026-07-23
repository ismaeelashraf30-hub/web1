import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, LayoutGrid, List as ListIcon, Sparkles, TrendingUp, Zap } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectDetailsModal } from "@/components/ProjectDetailsModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useStore, type Project } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "agent.hub — Discover AI Agents & Workflows" },
      {
        name: "description",
        content:
          "The community showcase for AI agents and automation workflows. Discover, share and remix production-ready builds from n8n, LangChain, AutoGen and more.",
      },
      { property: "og:title", content: "agent.hub — Discover AI Agents & Workflows" },
      { property: "og:description", content: "Showcase and discover production-ready AI agents and workflows." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverPage,
});

const FILTERS = ["All", "Agent", "Workflow"] as const;
type Filter = (typeof FILTERS)[number];

function DiscoverPage() {
  const { projects } = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [tag, setTag] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const openProjectDetails = (project: Project) => {
    setSelectedProject(project);
    setDetailsOpen(true);
  };

  const allTags = useMemo(() => {
    const s = new Set<string>();
    projects.forEach((p) => p.tags.forEach((t) => s.add(t)));
    return [...s].sort();
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== "All" && p.category !== filter) return false;
      if (tag && !p.tags.includes(tag)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.creator.name.toLowerCase().includes(q)
      );
    });
  }, [projects, query, filter, tag]);

  const stats = useMemo(
    () => ({
      total: projects.length,
      agents: projects.filter((p) => p.category === "Agent").length,
      workflows: projects.filter((p) => p.category === "Workflow").length,
      likes: projects.reduce((a, p) => a + p.likes, 0),
    }),
    [projects]
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60 bg-hero-gradient">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3 w-3" /> {stats.total} builds shipped by the community
            </div>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
              The home for <span className="text-gradient">AI agents</span> &{" "}
              <span className="text-gradient">workflows</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover, remix and publish production-ready agents built with n8n, LangChain,
              AutoGen, Python and more. Every build is open, forkable and battle-tested.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="bg-primary-gradient text-primary-foreground shadow-glow hover:opacity-90">
                <Link to="/publish">Publish your build</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/api-docs">Read the API</Link>
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-4 sm:gap-8">
              <Stat label="Agents" value={stats.agents} icon={<Sparkles className="h-4 w-4" />} />
              <Stat label="Workflows" value={stats.workflows} icon={<Zap className="h-4 w-4" />} />
              <Stat
                label="Total likes"
                value={stats.likes.toLocaleString()}
                icon={<TrendingUp className="h-4 w-4" />}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agents, workflows, tags, creators…"
              className="h-11 border-border/60 bg-card/60 pl-10 backdrop-blur"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg border border-border/60 bg-card/60 p-1">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    filter === f
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="flex rounded-lg border border-border/60 bg-card/60 p-1">
              <button
                onClick={() => setView("grid")}
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-md transition-colors",
                  view === "grid" ? "bg-secondary text-foreground" : "text-muted-foreground"
                )}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setView("list")}
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-md transition-colors",
                  view === "list" ? "bg-secondary text-foreground" : "text-muted-foreground"
                )}
                aria-label="List view"
              >
                <ListIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tag pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            onClick={() => setTag(null)}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
              tag === null
                ? "border-primary bg-primary/15 text-primary"
                : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
            )}
          >
            all tags
          </button>
          {allTags.map((t) => (
            <button
              key={t}
              onClick={() => setTag(tag === t ? null : t)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
                tag === t
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="mt-6">
          <p className="mb-4 text-xs text-muted-foreground">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </p>
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/60 p-12 text-center">
              <p className="text-sm text-muted-foreground">No builds match your filters.</p>
            </div>
          ) : (
            <div
              className={cn(
                view === "grid"
                  ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                  : "flex flex-col gap-3"
              )}
            >
              {filtered.map((p) => (
                <ProjectCard key={p.id} project={p} view={view} onOpenDetails={openProjectDetails} />
              ))}
            </div>
          )}
        </div>
      </section>

      <ProjectDetailsModal project={selectedProject} open={detailsOpen} onOpenChange={setDetailsOpen} />
      <Footer />
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur">
      <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[11px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <p className="font-mono">© 2026 agent.hub — built for developers</p>
        <div className="flex gap-4">
          <Link to="/api-docs" className="hover:text-foreground">API</Link>
          <Link to="/publish" className="hover:text-foreground">Publish</Link>
        </div>
      </div>
    </footer>
  );
}
