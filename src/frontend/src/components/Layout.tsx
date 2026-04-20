import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-card border-b border-border px-6 py-3 flex items-center justify-between flex-shrink-0 shadow-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Government of India
            </span>
            <span className="text-muted-foreground/40">|</span>
            <span className="text-xs font-semibold text-foreground uppercase tracking-wider truncate">
              Land Records Portal — Ramnagar Tehsil
            </span>
          </div>
          <div className="text-xs text-muted-foreground flex-shrink-0">
            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-background p-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-muted/40 border-t border-border px-6 py-2.5 flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}.{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors duration-200"
            >
              Built with love using caffeine.ai
            </a>
          </p>
          <p className="text-xs text-muted-foreground">
            Powered by Internet Computer Protocol
          </p>
        </footer>
      </div>
    </div>
  );
}
