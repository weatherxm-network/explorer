// FACT 2025 forecast accuracy for a cell, as shown on the station Forecast tab.
// Talks to the public FACT API directly (CORS-open) with the native `fetch`:
// the shared axios client adds an `X-WXM-CLIENT` header, which would force a
// preflight that the FACT API does not need to answer.

const FACT_API_URL = 'https://fact.weatherxm.com/api/v1/fact/best-model'
const FACT_TIMEOUT_MS = 3000
const PUBLISHED = 'PUBLISHED_HISTORICAL_CHAMPION'
const ROWS_SHOWN = 3

export type FactAccuracyScope = 'cell' | 'nearest' | 'country'
export type FactVariable = 'temperature' | 'wind_speed' | 'precipitation'

export interface FactAccuracyRow {
  rank: number
  id: string
  name: string
  isWeatherXM: boolean
  // Secondary line under the model name, e.g. "3rd of 17 models"
  subtitle: string
  // Formatted metric ("1.26 °C" or "70%") and its caption ("MAE" / "CELL WINS")
  value: string
  valueLabel: string
  // 0-100 width of the accuracy bar, relative to the top model
  barPercent: number
}

export interface FactAccuracy {
  scope: FactAccuracyScope
  championName: string
  // Hero metric split so the unit can be styled separately
  heroValue: string
  heroUnit: string
  heroLabel: string
  rows: FactAccuracyRow[]
  modelsCompeting: number | null
  stationCount: number | null
  distanceKm: number | null
  country: string | null
  verifiedCells: number | null
  lowConfidence: boolean
}

interface FactApiModel {
  rank?: number
  id: string
  name: string
  mae?: number
  unit?: string
  station_count?: number
  is_weatherxm_product?: boolean
  win_share_pct?: number
}

interface FactApiCellResult {
  status?: string
  champion_model?: FactApiModel | null
  station_count?: number | null
  models_competing?: number | null
  low_confidence?: boolean | null
  top_non_commissioned_models?: FactApiModel[] | null
}

interface FactApiResponse {
  cell_verification_result?: FactApiCellResult | null
  nearest_published_reference?: {
    distance_to_evaluated_cell_centroid_km?: number
    historical_result?: FactApiCellResult | null
  } | null
  regional_country_fallback?: {
    country?: string
    published_pooled_cells?: number
    champion_model?: FactApiModel | null
    runner_up_models?: FactApiModel[] | null
  } | null
}

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const isPublished = (
  result?: FactApiCellResult | null,
): result is FactApiCellResult & { champion_model: FactApiModel } =>
  result?.status === PUBLISHED && isNumber(result.champion_model?.mae)

const formatPercent = (value: number) => `${Math.round(value)}%`

const ordinal = (rank: number) => {
  const tens = rank % 100
  if (tens >= 11 && tens <= 13) return `${rank}th`
  return `${rank}${['th', 'st', 'nd', 'rd'][rank % 10] || 'th'}`
}

const isWeatherXMModel = (model: FactApiModel) =>
  !!model.is_weatherxm_product || model.id === 'MOSAIC'

// A published cell (the station's own, or the nearest one): models ranked by
// mean absolute error.
const fromCellResult = (
  result: FactApiCellResult & { champion_model: FactApiModel },
  scope: FactAccuracyScope,
  distanceKm: number | null,
): FactAccuracy => {
  const champion = result.champion_model
  const championMae = champion.mae as number
  const unit = champion.unit || '°C'
  const ranked = (result.top_non_commissioned_models || []).filter((model) =>
    isNumber(model.mae),
  )
  const models = ranked.length ? ranked : [champion]
  const competing = result.models_competing ?? null

  const subtitle = (model: FactApiModel, rank: number, mae: number) => {
    if (isWeatherXMModel(model)) {
      return competing
        ? `${ordinal(rank)} of ${competing} models`
        : 'WeatherXM forecast'
    }
    if (rank === 1) return 'Most accurate model'
    return `+${(mae - championMae).toFixed(2)} ${unit} vs #1`
  }

  return {
    scope,
    championName: champion.name,
    heroValue: championMae.toFixed(2),
    heroUnit: unit,
    heroLabel: 'average error',
    rows: models.slice(0, ROWS_SHOWN).map((model, index) => {
      const mae = model.mae as number
      const rank = model.rank ?? index + 1
      return {
        rank,
        id: model.id,
        name: model.name,
        isWeatherXM: isWeatherXMModel(model),
        subtitle: subtitle(model, rank, mae),
        value: `${mae.toFixed(2)} ${model.unit || unit}`,
        valueLabel: 'MAE',
        barPercent: mae > 0 ? Math.min(100, (championMae / mae) * 100) : 100,
      }
    }),
    modelsCompeting: competing,
    stationCount: result.station_count ?? champion.station_count ?? null,
    distanceKm,
    country: null,
    verifiedCells: null,
    lowConfidence: !!result.low_confidence,
  }
}

// Country benchmark: models ranked by the share of verified cells they win.
const fromCountry = (
  country: NonNullable<FactApiResponse['regional_country_fallback']>,
): FactAccuracy | null => {
  const champion = country.champion_model
  if (!champion || !country.country || !isNumber(champion.win_share_pct)) {
    return null
  }
  const championShare = champion.win_share_pct
  const models = [champion, ...(country.runner_up_models || [])].filter(
    (model) => isNumber(model.win_share_pct),
  )

  return {
    scope: 'country',
    championName: champion.name,
    heroValue: String(Math.round(championShare)),
    heroUnit: '%',
    heroLabel: 'of cells won',
    rows: models.slice(0, ROWS_SHOWN).map((model, index) => {
      const share = model.win_share_pct as number
      return {
        rank: index + 1,
        id: model.id,
        name: model.name,
        isWeatherXM: isWeatherXMModel(model),
        subtitle: isWeatherXMModel(model)
          ? `${ordinal(index + 1)} in ${country.country}`
          : index === 0
            ? 'Wins the most cells'
            : 'Runner-up',
        value: formatPercent(share),
        valueLabel: 'CELL WINS',
        barPercent:
          championShare > 0 ? Math.min(100, (share / championShare) * 100) : 0,
      }
    }),
    modelsCompeting: null,
    stationCount: null,
    distanceKm: null,
    country: country.country,
    verifiedCells: country.published_pooled_cells ?? null,
    lowConfidence: false,
  }
}

// Exact cell → nearest published cell → country benchmark → nothing to show.
export const normalizeFactAccuracy = (
  response: FactApiResponse,
): FactAccuracy | null => {
  const cell = response.cell_verification_result
  if (isPublished(cell)) return fromCellResult(cell, 'cell', null)

  const nearest = response.nearest_published_reference
  if (isPublished(nearest?.historical_result)) {
    const distance = nearest?.distance_to_evaluated_cell_centroid_km
    return fromCellResult(
      nearest.historical_result,
      'nearest',
      isNumber(distance) ? distance : null,
    )
  }

  const country = response.regional_country_fallback
  return country ? fromCountry(country) : null
}

// One request per cell per page session: switching tabs or stations within a
// cell reuses the result. Failures are not cached, so a later visit retries.
const cache = new Map<string, Promise<FactAccuracy | null>>()

export const fetchFactAccuracy = (
  lat: number,
  lon: number,
  cellIndex: string,
  variable: FactVariable = 'temperature',
): Promise<FactAccuracy | null> => {
  const cacheKey = `${cellIndex}:${variable}`
  const cached = cache.get(cacheKey)
  if (cached) return cached

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FACT_TIMEOUT_MS)
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    variable,
    lead_day: '1',
  })

  const request = fetch(`${FACT_API_URL}?${params}`, {
    signal: controller.signal,
  })
    .then((response) => {
      if (!response.ok) throw new Error(`FACT API ${response.status}`)
      return response.json()
    })
    .then((data: FactApiResponse) => normalizeFactAccuracy(data))
    .catch((error) => {
      cache.delete(cacheKey)
      throw error
    })
    .finally(() => clearTimeout(timer))

  cache.set(cacheKey, request)
  return request
}
