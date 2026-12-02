import {
  UGANDA_NATIONAL_GADM,
  resolveDistrictGadm,
  getDistrictName,
} from "../../config/ugandaDistrictGadm.js";

/**
 * Resolve the requested geography from query params.
 * Accepts `gadm_id` (e.g. UGA.16_1) or `district` (display name).
 */
export function resolveGeography(query) {
  const raw = query.gadm_id ?? query.district ?? query.geography;
  if (raw == null || raw === "" || raw === "national" || raw === UGANDA_NATIONAL_GADM) {
    return { gadmId: UGANDA_NATIONAL_GADM, districtName: null };
  }
  if (typeof raw !== "string") {
    return {
      error: "geography must be a single string (gadm_id, district, or geography query param)",
      status: 400,
    };
  }
  const gadmId = resolveDistrictGadm(raw);
  if (!gadmId) {
    return {
      error: `Unknown or unmapped district: "${raw}". See GET /api/v1/emissions/districts.`,
      status: 404,
    };
  }
  return { gadmId, districtName: getDistrictName(gadmId) };
}