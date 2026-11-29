// Helpers for SPV (Station Photo Verification) scores.

/**
 * SPV scores are exposed by the API in the 0–1 range. Returns a rounded
 * percentage, or null when the score is missing / not a finite number.
 */
export const spvScoreToPercent = (score?: number | null): number | null => {
  if (typeof score !== 'number' || !Number.isFinite(score)) return null
  const percent = score <= 1 ? score * 100 : score
  return Math.round(Math.min(Math.max(percent, 0), 100))
}

/** Vuetify theme color matching the thresholds used for Data Quality. */
export const spvScoreColor = (percent: number | null): string => {
  if (percent === null) return 'mediumGrey'
  if (percent >= 80) return 'success'
  if (percent >= 20) return 'warning'
  return 'error'
}
