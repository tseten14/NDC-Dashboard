/** A compact, aligned summary of each pledge, its evidence and its progress. */
import type { CSSProperties } from "react";
import { DashboardEvidence } from "./DashboardEvidence";
import { dashboardTargetData } from "@/lib/dashboard-target-data";
import { targetTitle } from "@/lib/target-display";
import { getTargetsForSector, type NDCTarget, type SectorId } from "@/data/uganda-ndc-data";
import { useEmissionsData } from "@/context/EmissionsDataContext";
import { getClimateTraceSectorForTarget, isDistrictProgressBlocked, isIndicatorPanelTarget } from "@/lib/emissions-integration";
import { getTargetPlainLanguage } from "@/lib/target-plain-language";
import { cn } from "@/lib/utils";

const STATUS = {
  "on-track": { label: "On track", text: "text-emerald-700 dark:text-emerald-300", bar: "bg-emerald-500" },
  "at-risk": { label: "At risk", text: "text-amber-800 dark:text-amber-300", bar: "bg-amber-500" },
  "off-track": { label: "Off track", text: "text-red-700 dark:text-red-300", bar: "bg-red-500" },
  unknown: { label: "Not assessed", text: "text-muted-foreground", bar: "bg-slate-400" },
};

export function TargetProgressBoard({ selectedSector, selectedTargetId, onSelectTarget }: {
  selectedSector: SectorId;
  selectedTargetId: string | null;
  onSelectTarget: (id: string) => void;
}) {
  const targets = getTargetsForSector(selectedSector);
  return (
    <section aria-label="Targets, evidence and progress" className="rounded-2xl border border-border bg-card p-4 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-6">
      <div className="mb-5 hidden grid-cols-3 gap-5 md:grid">
        <BoardHeading label="Targets" description="What Uganda has pledged" color="text-amber-800 dark:text-amber-300" />
        <BoardHeading label="Evidence" description="Our data sources" color="text-cyan-800 dark:text-cyan-300" />
        <BoardHeading label="Progress" description="Distance toward the target" color="text-teal-800 dark:text-teal-300" />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 md:hidden"><BoardHeading label="Targets" description="Uganda’s pledges" color="text-amber-800 dark:text-amber-300" /><BoardHeading label="Progress" description="Latest available data" color="text-teal-800 dark:text-teal-300" /></div>
      <div className="ndc-summary-grid" style={{ "--target-count": targets.length } as CSSProperties}>
        <aside className="ndc-summary-evidence min-w-0"><h2 className="mb-4 text-lg font-bold text-cyan-800 dark:text-cyan-300 md:hidden">Evidence</h2><DashboardEvidence /></aside>
        {targets.map((target, index) => <TargetRow key={target.id} row={index + 1} target={target} selected={selectedTargetId === target.id} onSelect={() => onSelectTarget(target.id)} />)}
      </div>
      <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        Select a card for details. Targets: Uganda NDC (2022). Climate TRACE and UNData are live sources. National-report progress is demo data.
      </p>
    </section>
  );
}

function BoardHeading({ label, description, color }: { label: string; description: string; color: string }) {
  return <div><h2 className={cn("text-lg font-bold uppercase tracking-widest", color)}>{label}</h2><p className="mt-1 text-xs text-muted-foreground">{description}</p></div>;
}

function TargetRow({ target, selected, onSelect, row }: { target: NDCTarget; selected: boolean; onSelect: () => void; row: number }) {
  const emissions = useEmissionsData();
  const indicator = isIndicatorPanelTarget(target);
  const sector = getClimateTraceSectorForTarget(target);
  const { latest, progress, isDemo } = dashboardTargetData(target, emissions);
  const loading = indicator
    ? emissions.indicatorPanelLoading
    : sector ? emissions.sectorLoading[sector] : emissions.summaryIsLoading;
  const { percent, status } = progress;
  const scored = latest != null && percent != null && Number.isFinite(percent);
  const displayPercent = scored ? Math.min(100, Math.max(0, percent)) : 0;
  const cfg = STATUS[status];
  const blocked = isDistrictProgressBlocked(target, emissions.isDistrictView);
  const scopeNote = sector ? emissions.progressBySector[sector]?.scope_note : undefined;
  const unscoredReason = blocked
    ? "National target · district view"
    : loading && !latest ? "Waiting for evidence"
    : !latest ? "No data available"
    : latest.year <= target.baselineYear ? "Newer data needed"
    : scopeNote ? "Different coverage"
    : "More evidence needed";
  const card = "flex min-w-0 flex-col justify-center rounded-xl border px-5 py-5 min-h-[132px]";

  return (
    <article aria-label={targetTitle(target)} data-target-row={target.id} className="ndc-summary-row" style={{ "--target-row": row } as CSSProperties}>
      <button type="button" aria-label={`Select target ${target.id}: ${getTargetPlainLanguage(target).summary}`} aria-pressed={selected} onClick={onSelect}
        className={cn(card, "ndc-summary-target group relative border-amber-600/40 bg-amber-50/30 text-left transition-colors hover:border-amber-600 hover:bg-amber-50 dark:bg-slate-900 dark:hover:bg-slate-800", selected && "ring-2 ring-amber-500")}>
        <span className="pr-4 text-xl font-semibold leading-snug">{targetTitle(target)}</span>
        <span className="mt-3 text-sm text-muted-foreground">Target · {target.targetYear}</span>
      </button>
      <div className={cn(card, "ndc-summary-progress border-teal-700/30 bg-teal-50/20 dark:bg-slate-900")}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">{isDemo ? "Demo" : scored ? "" : "Awaiting data"}</p>
          <span className="text-2xl font-bold tabular-nums">{Math.round(displayPercent)}%</span>
        </div>
        <div role="progressbar" data-progress-available={scored}  aria-label={`${targetTitle(target)} progress toward target`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={displayPercent} aria-valuetext={scored ? `${Math.round(displayPercent)}% toward target` : "Awaiting comparable data; 0% placeholder"} className="h-3.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div className={cn("h-full rounded-full", cfg.bar)} style={{ width: `${displayPercent}%` }} />
          </div>
        {!scored && <p className="mt-3 text-xs text-muted-foreground">{unscoredReason} · 0% pending</p>}
      </div>
    </article>
  );
}
