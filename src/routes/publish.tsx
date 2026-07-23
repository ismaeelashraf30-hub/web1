import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useStore, type Category } from "@/lib/store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/publish")({
  head: () => ({
    meta: [
      { title: "Publish a build — agent.hub" },
      { name: "description", content: "Share your AI agent or automation workflow with the agent.hub community." },
      { property: "og:title", content: "Publish a build — agent.hub" },
      { property: "og:description", content: "Publish your AI agent or workflow to agent.hub." },
    ],
  }),
  component: PublishPage,
});

function PublishPage() {
  const { user, addProject } = useStore();
  const navigate = useNavigate();
  const [category, setCategory] = useState<Category>("Agent");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [workflowJson, setWorkflowJson] = useState("");
  const [docsUrl, setDocsUrl] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addTag = () => {
    const t = tagInput.trim();
    if (!t || tags.includes(t) || tags.length >= 8) return;
    setTags([...tags, t]);
    setTagInput("");
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (title.trim().length < 4) e.title = "Title must be at least 4 characters";
    if (description.trim().length < 20) e.description = "Description must be at least 20 characters";
    if (tags.length === 0) e.tags = "Add at least one tag";
    if (docsUrl && !/^https?:\/\//.test(docsUrl)) e.docsUrl = "Must be a valid URL";
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    addProject({
      title: title.trim(),
      description: description.trim(),
      category,
      tags,
      systemPrompt: systemPrompt || undefined,
      workflowJson: workflowJson || undefined,
      docsUrl: docsUrl || undefined,
    });
    toast.success("Published! Your build is live.");
    setLoading(false);
    navigate({ to: "/" });
  };

  if (!user) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Sign in to publish</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Create an account to share your agent or workflow with the community.
          </p>
          <Button
            asChild
            className="mt-6 bg-primary-gradient text-primary-foreground shadow-glow hover:opacity-90"
          >
            <Link to="/auth">Sign in / Sign up</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-wider text-primary">New build</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Publish your <span className="text-gradient">agent or workflow</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Share the good stuff. Add clear docs so others can remix your build.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="space-y-6 rounded-2xl border border-border/60 bg-card/60 p-6 backdrop-blur-xl sm:p-8"
        >
          <div>
            <Label className="mb-2 block text-xs font-medium">Type</Label>
            <div className="flex gap-2">
              {(["Agent", "Workflow"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "flex-1 rounded-lg border px-4 py-3 text-left transition-all",
                    category === c
                      ? "border-primary bg-primary/10 shadow-glow"
                      : "border-border/60 bg-secondary/30 hover:border-border"
                  )}
                >
                  <p className="text-sm font-semibold">{c}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {c === "Agent" ? "Autonomous LLM agent" : "Multi-step automation flow"}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <Field label="Title" error={errors.title}>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Customer Support Telegram Agent"
              maxLength={100}
            />
          </Field>

          <Field label="Description" error={errors.description}>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does it do? Who is it for? What tools does it use?"
              rows={4}
              maxLength={500}
            />
          </Field>

          {category === "Agent" ? (
            <Field label="System prompt (optional)">
              <Textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="You are a helpful assistant that…"
                rows={5}
                className="font-mono text-xs"
              />
            </Field>
          ) : (
            <Field label="Workflow JSON (optional)">
              <Textarea
                value={workflowJson}
                onChange={(e) => setWorkflowJson(e.target.value)}
                placeholder='{"nodes": [...], "connections": {...}}'
                rows={5}
                className="font-mono text-xs"
              />
            </Field>
          )}

          <Field label="Documentation URL (optional)" error={errors.docsUrl}>
            <Input
              value={docsUrl}
              onChange={(e) => setDocsUrl(e.target.value)}
              placeholder="https://github.com/you/repo"
            />
          </Field>

          <Field label="Tags" error={errors.tags}>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="n8n, LangChain, Python…"
              />
              <Button type="button" variant="outline" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-secondary/50 px-2 py-1 font-mono text-[11px]"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => setTags(tags.filter((x) => x !== t))}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Field>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => navigate({ to: "/" })}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-primary-gradient text-primary-foreground shadow-glow hover:opacity-90"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish build"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
