import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles, Plus, LogOut, Code2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { user, signOut } = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const link = (to: string, label: string) => (
    <Link
      to={to}
      className={cn(
        "text-sm font-medium transition-colors",
        pathname === to ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary-gradient shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-mono text-sm font-bold tracking-tight sm:text-base">
            agent<span className="text-gradient">.hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {link("/", "Discover")}
          {link("/publish", "Publish")}
          {link("/api-docs", "API")}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="ghost" className="hidden sm:flex">
            <Link to="/api-docs">
              <Code2 className="h-4 w-4" /> Docs
            </Link>
          </Button>
          {user ? (
            <>
              <Button asChild size="sm" className="bg-primary-gradient text-primary-foreground shadow-glow hover:opacity-90">
                <Link to="/publish">
                  <Plus className="h-4 w-4" /> Publish
                </Link>
              </Button>
              <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/60 py-1 pl-1 pr-3">
                <div className="grid h-6 w-6 place-items-center rounded-full bg-primary-gradient text-[10px] font-bold text-primary-foreground">
                  {user.avatar}
                </div>
                <span className="hidden text-xs font-medium sm:inline">{user.name}</span>
                <button
                  onClick={signOut}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <Button asChild size="sm" className="bg-primary-gradient text-primary-foreground shadow-glow hover:opacity-90">
              <Link to="/auth">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
