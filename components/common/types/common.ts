import type { Value } from 'firebase/remote-config'

export interface Units {
  humidity: string
  precip: string
  press: string
  solarIrradiance: string
  temp: string
  uv: string
  windDir: string
  windSpeed: string
}

export interface CurrentWeather {
  dew_point: number
  feels_like: number
  humidity: number
  icon: string
  precipitation: number
  precipitation_accumulated: number
  solar_irradiance: number
  pressure: number
  temperature: number
  timestamp: string
  uv_index: number
  wind_direction: number
  wind_gust: number
  wind_speed: number
}

export interface Bundle {
  name: string
  title: string
  connectivity: 'cellular' | 'wifi' | 'helium'
  ws_model: string
  gw_model: string
}

export interface StationPhotoItem {
  url: string
  score: number
  validity?: string | null
}

export interface Device {
  address: string
  bundle: Bundle
  cellCenter: {
    lat: number
    lon: number
  }
  cellIndex: string
  current_weather: CurrentWeather
  id: string
  isActive: boolean
  // Optional connectivity detail. When absent, `isActive` alone drives the UI.
  gateway_online?: boolean
  connection_status?: 'online' | 'gateway_only' | 'offline'
  lastWeatherStationActivity: string
  metrics: {
    qod_score: number
    pol_reason: 'LOCATION_NOT_VERIFIED' | 'NO_LOCATION_DATA' | null
    ts: string
    has_wallet?: boolean
  }
  name: string
  profile: string
  timezone: string
  has_wallet?: boolean
  photoUrl?: string | null
  // SPV (Station Photo Verification) fields. All optional so the UI keeps
  // working against API versions that do not expose them yet.
  photos?: StationPhotoItem[] | null
  spv_score?: number | null
  has_photos?: boolean
  photo_count?: number
  cellActiveDeviceCount?: number
  cellAvgDataQuality?: number
}

export interface InfoBannerConfig {
  web_info_banner_action_label: Value
  web_info_banner_background_url: Value
  web_info_banner_dismissable: Value
  web_info_banner_id: Value
  web_info_banner_message: Value
  web_info_banner_show: Value
  web_info_banner_title: Value
  web_info_banner_url: Value
  web_info_button_show: Value
}
