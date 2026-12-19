/**
 * The expected shape of the indicator panel data.
 *
 * Defines what an indicator entry must contain — its latest value, its units and
 * its quality-review status — so the cockpit screens always receive complete
 * records.
 */
import { z } from "zod";

const finiteNullable = z.number().finite().nullable();
const finiteYear = z.number().finite();

export const indicatorPanelMetaSchema = z.object({
  targetId: z.string(),
  baselineYear: finiteYear,
  baselineValue: finiteNullable,
  targetYear: finiteYear,
  targetValue: finiteNullable,
  unit: z.string(),
  dataProviders: z.array(z.string()),
  sourceType: z.string(),
  mrvOwnerMinistry: z.string(),
  qaqcStatus: z.string(),
  isValidated: z.boolean(),
  lastUpdated: z.string(),
  note: z.string().optional(),
  sourceUrl: z.string().url().optional(),
  variableId: z.string().optional(),
  isDemo: z.boolean().optional(),
});

export const indicatorPanelEntrySchema = z.object({
  meta: indicatorPanelMetaSchema,
  timeseries: z.array(
    z.object({
      year: finiteYear,
      value: finiteNullable,
    }),
  ),
});

export const indicatorPanelResponseSchema = z.object({
  since: finiteYear,
  to: finiteYear,
  targets: z.record(indicatorPanelEntrySchema),
  data_source: z.string(),
});
