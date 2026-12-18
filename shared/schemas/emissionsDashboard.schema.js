/**
 * The expected shape of the emissions dashboard data.
 *
 * Describes the payload the dashboard screen is built from — the yearly figures,
 * the progress calculation, the per-sector summaries and the reconciliation
 * check. The API validates against this before responding, so the screen can
 * never be handed a half-formed payload and draw a misleading chart from it.
 */
import { z } from "zod";

const sectorStatusSchema = z.enum(["on_track", "at_risk", "mixed", "off_track", "unknown"]);
const finiteNullable = z.number().finite().nullable();
const finiteYear = z.number().finite();

export const timeseriesPointSchema = z.object({
  year: finiteYear,
  value: finiteNullable,
});

export const progressResponseSchema = z.object({
  sector: z.string(),
  progress_comparable: z.boolean().optional(),
  unit: z.string().optional(),
  label: z.string().optional(),
  condition: z.string().optional(),
  baseline_year: finiteYear,
  baseline_value: finiteNullable,
  target_year: finiteYear,
  target_value: finiteNullable,
  latest_year: finiteNullable,
  latest_value: finiteNullable,
  progress_pct: finiteNullable,
  status: sectorStatusSchema,
  data_source: z.string().optional(),
  methodology: z.string().optional(),
  scope_note: z.string().nullable().optional(),
  trace_yoy_pct: finiteNullable.optional(),
  baseline_vs_trace_delta_mt: finiteNullable.optional(),
  missing_slugs: z.array(z.string()).optional(),
});

export const sectorSummarySchema = z.object({
  latest_year: finiteNullable,
  latest_value: finiteNullable,
  status: sectorStatusSchema,
  progress_pct: finiteNullable,
});

export const reconciliationSchema = z.object({
  reference_year: finiteYear,
  country_total_mt: finiteNullable,
  sector_sum_mt: finiteNullable,
  ui_sector_sum_mt: finiteNullable,
  delta_mt: finiteNullable,
  unmapped_slugs: z.array(z.string()).optional(),
  missing_slugs: z.array(z.string()).optional(),
  slug_breakdown: z.record(finiteNullable).optional(),
  note: z.string().optional(),
});

export const emissionsDashboardSchema = z.object({
  since: finiteYear,
  to: finiteYear,
  inventory_year: finiteYear,
  gas: z.string().optional(),
  geography: z.enum(["national", "district"]).optional(),
  gadm_id: z.string().optional(),
  district_name: z.string().nullable().optional(),
  target_scope: z.enum(["national", "district"]).optional(),
  on_track: finiteYear,
  off_track: finiteYear,
  mixed: finiteYear,
  impl_gaps: finiteNullable.optional(),
  mrv_gaps: finiteNullable.optional(),
  global_rank: finiteNullable,
  total_co2e_mtco2e: finiteNullable,
  yoy_change_mtco2e: finiteNullable,
  data_stale: z.boolean(),
  from_cache: z.boolean(),
  data_source: z.string(),
  api_docs_url: z.string().optional(),
  total_timeseries: z.array(timeseriesPointSchema).optional(),
  timeseries: z.record(z.array(timeseriesPointSchema)),
  progress: z.record(progressResponseSchema),
  sectors: z.record(sectorSummarySchema),
  slug_breakdown_by_sector: z.record(z.unknown()).optional(),
  reconciliation: reconciliationSchema.optional(),
  coverage: z.record(z.unknown()).optional(),
});
