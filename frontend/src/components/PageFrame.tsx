/**
 * Shared page heading and width.
 *
 * New screens use this so type size, measure, and spacing stay the same
 * as the list of pages grows.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageFrame({
  title,
  lede,
  note,
  width = "read",
  children,
}: {
  title: string;
  lede?: string;
  note?: string;
  width?: "read" | "wide";
  children: ReactNode;
}) {
  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <div className={cn("mx-auto w-full px-4 py-6 sm:px-6 sm:py-10", width === "wide" ? "max-w-6xl" : "max-w-5xl")}>
        <header className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-8 sm:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.12),transparent_65%)]" />
          <div className="relative">
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h1>
            {lede && <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{lede}</p>}
            {note && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{note}</p>}
          </div>
        </header>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
