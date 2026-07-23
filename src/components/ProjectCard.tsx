import { Link } from "@tanstack/react-router";
import { ArrowRight, Code2, ExternalLink, Heart, User as UserIcon } from "lucide-react";
import type { KeyboardEvent, MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useStore, type Project } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProjectCard({
  project,
  view,
  onOpenDetails,
}: {
  project: Project;
  view: "grid" | "list";
  onOpenDetails?: (project: Project) => void;
}) {
  const { liked, toggleLike } = useStore();
  const isLiked = liked.has(project.id);

  const handleOpenDetails = () => {
    onOpenDetails?.(project);
  };

  const handleButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    handleOpenDetails();
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpenDetails();
    }
  };

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={handleOpenDetails}
      onKeyDown={handleCardKeyDown}
      className={cn(
        "group relative cursor-pointer overflow-hidden border-border/60 bg-card/60 backdrop-blur transition-all hover:border-primary/50 hover:shadow-glow",
        view === "list" ? "flex flex-col gap-4 p-5 sm:flex-row sm:items-start" : "flex flex-col p-5"
      )}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      <div className={cn("flex min-w-0 flex-1 flex-col gap-3", view === "list" && "sm:pr-4")}>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={cn(
              "border-0 text-[10px] font-semibold uppercase tracking-wider",
              project.category === "Agent"
                ? "bg-primary/15 text-primary"
                : "bg-accent/20 text-accent"
            )}
          >
            {project.category}
          </Badge>
          {project.businessCategory ? (
            <span className="rounded-full border border-border/60 bg-secondary/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {project.businessCategory}
            </span>
          ) : null}
          <span className="text-xs text-muted-foreground">{project.createdAt}</span>
        </div>

        <h3 className="text-lg font-semibold leading-tight text-foreground group-hover:text-gradient">
          {project.title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <span
              key={t}
              className="rounded-md border border-border/60 bg-secondary/50 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-gradient text-[10px] font-bold text-primary-foreground">
              {project.creator.avatar}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">{project.creator.name}</p>
              <p className="truncate text-[10px] text-muted-foreground">@{project.creator.handle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {project.docsUrl && (
              <Button
                asChild
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={(event) => event.stopPropagation()}
              >
                <a href={project.docsUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                toggleLike(project.id);
              }}
              className={cn(
                "h-8 gap-1.5 px-2 text-xs transition-colors",
                isLiked && "text-primary hover:text-primary"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", isLiked && "fill-current")} />
              {project.likes.toLocaleString()}
            </Button>
            <Button size="sm" variant="ghost" onClick={handleButtonClick} className="h-8 gap-1.5 px-2 text-xs">
              <Code2 className="h-3.5 w-3.5" />
              Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function EmptyCreatorBadge() {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <UserIcon className="h-3.5 w-3.5" /> Guest
    </div>
  );
}

export function AuthCTA() {
  return (
    <Link
      to="/auth"
      className="inline-flex items-center rounded-md bg-primary-gradient px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
    >
      Sign in
    </Link>
  );
}
