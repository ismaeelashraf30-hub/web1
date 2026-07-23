import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Clock3, Code2, Copy, Cpu, Sparkles, Workflow } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Project } from "@/lib/store";

interface ProjectDetailsModalProps {
  project: Project | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProjectDetailsModal({ project, open, onOpenChange }: ProjectDetailsModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  if (!project) return null;

  const handleCopy = async () => {
    if (!project.codeSample) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(project.codeSample);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl border-border/60 bg-card/95 p-0 shadow-card">
        <div className="max-h-[90vh] overflow-y-auto">
          <div className="border-b border-border/60 bg-background/70 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={
                      project.category === "Agent"
                        ? "border-primary/40 bg-primary/15 text-primary"
                        : "border-accent/40 bg-accent/15 text-accent"
                    }
                  >
                    {project.category}
                  </Badge>
                  {project.businessCategory ? (
                    <span className="rounded-full border border-border/60 bg-secondary/60 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      {project.businessCategory}
                    </span>
                  ) : null}
                  <span className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                    {project.createdAt}
                  </span>
                </div>
                <DialogHeader className="space-y-2 text-left">
                  <DialogTitle className="text-2xl font-semibold text-foreground">
                    {project.title}
                  </DialogTitle>
                  <DialogDescription className="max-w-2xl text-sm leading-7 text-muted-foreground">
                    {project.description}
                  </DialogDescription>
                </DialogHeader>
              </div>

              {project.docsUrl ? (
                <Button asChild variant="outline" className="border-border/60 bg-background/70">
                  <a href={project.docsUrl} target="_blank" rel="noreferrer">
                    Open docs
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </Button>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border/60 bg-secondary/60 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-6">
              <section className="rounded-2xl border border-border/60 bg-background/60 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Overview
                </div>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {project.details?.overview ?? project.description}
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <InfoTile
                    label="Runtime"
                    value={project.details?.runtime ?? "Realtime orchestration"}
                    icon={<Clock3 className="h-4 w-4" />}
                  />
                  <InfoTile
                    label="Integrations"
                    value={project.details?.integration ?? "APIs + webhooks"}
                    icon={<Cpu className="h-4 w-4" />}
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-border/60 bg-background/60 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Workflow className="h-4 w-4 text-accent" />
                  What this build does
                </div>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                  {(project.details?.highlights ?? []).map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {project.documentation && project.documentation.length > 0 ? (
                <section className="rounded-2xl border border-border/60 bg-background/60 p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Code2 className="h-4 w-4 text-primary" />
                    Implementation guide
                  </div>
                  <ol className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                    {project.documentation.map((step, index) => (
                      <li key={step} className="flex gap-2">
                        <span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}
            </div>

            <section className="rounded-2xl border border-border/60 bg-background/70 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Reference implementation</p>
                    <p className="text-xs text-muted-foreground">
                      {project.codeLanguage === "json"
                        ? "n8n workflow export"
                        : "Production-ready agent scaffold"}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={handleCopy} className="gap-2">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy Code"}
                </Button>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-border/60 bg-[#07111f]">
                <pre className="max-h-[420px] overflow-auto p-4 text-[11px] leading-6 text-slate-200">
                  <code>{project.codeSample}</code>
                </pre>
              </div>
            </section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InfoTile({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-3">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
