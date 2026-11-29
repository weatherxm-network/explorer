import dayjs from 'dayjs'
import type { Device } from '~/components/common/types/common'

// ---------------------------------------------------------------------------
// Commercial links (single source of truth for every Shop / Pro / FACT CTA)
// ---------------------------------------------------------------------------

export const STATION_PRICES = {
  d1: { name: 'D1 Wi-Fi', price: '$199' },
  h2: { name: 'H2 LoRaWAN', price: '$189' },
} as const

export const shopUrl = (medium: string) =>
  `https://weatherxm.com/stations/?utm_source=explorer&utm_medium=${medium}`

// The query string goes before the `#pro` anchor: anything after `#` is part
// of the fragment and never reaches the server or analytics.
export const proUrl = (medium: string) =>
  `https://weatherxm.com/data/?utm_source=explorer&utm_medium=${medium}#pro`

export const factBannerUrl =
  'https://fact.weatherxm.com/?utm_source=explorer&utm_medium=map_banner'

export const factCellUrl = (
  lat: number,
  lon: number,
  cellIndex: string,
  medium?: string,
  variable: 'temperature' | 'wind_speed' | 'precipitation' = 'temperature',
) =>
  `https://fact.weatherxm.com/?lat=${lat}&lon=${lon}&cell=${cellIndex}&var=${variable}&lead=1&utm_source=explorer${
    medium ? `&utm_medium=${medium}` : ''
  }`

export const factHomeUrl = (medium: string) =>
  `https://fact.weatherxm.com/?utm_source=explorer&utm_medium=${medium}`

// WeatherXM Network Association site (tokenomics + rewards docs).
// Use the canonical domain: weatherxm.net 301s to the bare root and drops path + UTMs.
const NETWORK_BASE = 'https://weatherxm.network'

export const networkUrl = (medium: string, path = '/') =>
  `${NETWORK_BASE}${path}?utm_source=explorer&utm_medium=${medium}`

// ---------------------------------------------------------------------------
// Station state helpers
// ---------------------------------------------------------------------------

export type ConnectionState = 'online' | 'gateway_only' | 'offline'

// `connection_status` / `gateway_online` are optional API fields. Without
// them every non-active station resolves to `offline`, as before.
export const getConnectionState = (
  device?: Partial<Device> | null,
): ConnectionState => {
  if (!device || device.isActive) return 'online'
  if (
    device.connection_status === 'gateway_only' ||
    device.gateway_online === true
  ) {
    return 'gateway_only'
  }
  return 'offline'
}

export const LOW_QOD_THRESHOLD = 50

// Explorer's API reports QoD as a 0-100 percentage. A fractional value
// strictly between 0 and 1 can only come from a 0-1 scale, so it is scaled up.
export const getQodPercent = (
  score: number | null | undefined,
): number | null => {
  if (typeof score !== 'number' || Number.isNaN(score)) return null
  return score > 0 && score < 1 ? score * 100 : score
}

// A live station whose data quality is below our bar.
export const isLowQodStation = (device?: Partial<Device> | null) => {
  if (!device?.isActive) return false
  const qod = getQodPercent(device.metrics?.qod_score)
  return qod !== null && qod < LOW_QOD_THRESHOLD
}

// "May 18, 2024" for the last time the station reported, or null if unknown.
export const getLastReportedDate = (device?: Partial<Device> | null) => {
  const raw =
    device?.lastWeatherStationActivity || device?.current_weather?.timestamp
  if (!raw) return null
  const parsed = dayjs(raw)
  return parsed.isValid() ? parsed.format('MMM D, YYYY') : null
}

export const GATEWAY_ONLY_LABEL = 'Gateway Online · Outdoor Sensor Offline'
export const GATEWAY_ONLY_TOOLTIP =
  'The indoor gateway is connected, but the outdoor weather sensor is not currently reporting — likely a battery or wireless link issue.'

// Mirrors the Proof-of-Location status shown in Station Health: verified means
// the daily check ran and raised no location issue.
export const isLocationVerified = (device?: Partial<Device> | null) => {
  const metrics = device?.metrics
  if (!metrics || metrics.pol_reason) return false
  return !!metrics.qod_score || !!metrics.ts
}
