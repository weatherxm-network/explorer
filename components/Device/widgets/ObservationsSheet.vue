<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import dayjs from 'dayjs'
  import utc from 'dayjs/plugin/utc'
  import timezone from 'dayjs/plugin/timezone.js'
  import { computed } from 'vue'
  import units from '../../Mapbox/widgets/SettingsUtils/units'
  import type { Device } from '~/components/common/types/common'
  import DetailsCardMeasurement from './DetailsCardMeasurement.vue'
  import index from '~/assets/animations/index'
  import { useSettingsStore } from '~/stores/settingsStore'
  import { hasPartialObservationData } from '~/utils/common'

  import Forecast from '~/components/Device/widgets/Forecast.vue'
  import OfflineStationCta from './OfflineStationCta.vue'
  import NearbyQualityStationsCard from './NearbyQualityStationsCard.vue'
  import FactLink from '~/components/common/FactLink.vue'
  import {
    GATEWAY_ONLY_LABEL,
    GATEWAY_ONLY_TOOLTIP,
    getConnectionState,
    getLastReportedDate,
    isLowQodStation,
  } from '~/utils/commercial'

  dayjs.extend(utc)
  dayjs.extend(timezone)

  interface Props {
    device?: Device
  }

  const props = withDefaults(defineProps<Props>(), {
    device: () => ({
      cellIndex: '',
      id: '',
      isActive: true,
      lastWeatherStationActivity: '',
      name: '',
      profile: '',
      timezone: '',
      current_weather: {
        dew_point: 0,
        feels_like: 0,
        humidity: 0,
        icon: 'not_available',
        precipitation: 0,
        precipitation_accumulated: 0,
        solar_irradiance: 0,
        pressure: 0,
        temperature: 0,
        timestamp: '',
        uv_index: 0,
        wind_direction: 0,
        wind_gust: 0,
        wind_speed: 0,
      },
    }),
  })

  const emits = defineEmits(['openWindow', 'findNearby'])
  const { trackGAevent } = useGAevents()
  const { calcCurrentWeather } = useWeatherStuff()
  const settingsStore = useSettingsStore()
  const currentUnits = ref(units.calcUnits())
  const displayCurrentMeasurements = ref(
    calcCurrentWeather(props.device.current_weather, currentUnits.value),
  )

  const nav = window.navigator.language

  const display = ref(useDisplay())
  const feelsLikeStaticText = ref('Feels Like')
  const measurements = ref([
    {
      measurement: 'Humidity',
      icon: 'mdi-water-percent',
      unit: 'humidity',
      key: 'humidity',
    },
    {
      measurement: 'Wind',
      icon: 'mdi-weather-windy',
      unit: 'windSpeed',
      key: 'windSpeed',
    },
    {
      measurement: 'Precip Rate',
      icon: 'mdi-weather-rainy',
      unit: 'precip',
      key: 'precip',
    },
  ])
  const measurements2 = ref([
    {
      measurement: 'Wind Gust',
      icon: 'mdi-weather-windy',
      unit: 'windSpeed',
      key: 'windGust',
    },
    {
      measurement: 'Pressure (abs)',
      icon: 'mdi-gauge',
      unit: 'press',
      key: 'press',
    },
    {
      measurement: 'Solar Radiation',
      icon: 'mdi-white-balance-sunny',
      unit: 'solarIrradiance',
      key: 'solarIrradiance',
    },
  ])
  const measurements3 = ref([
    {
      measurement: 'Daily Precip',
      icon: 'mdi-weather-rainy',
      unit: 'precip',
      key: 'precipAccum',
    },
    {
      measurement: 'Dew Point',
      icon: 'mdi-thermometer-water',
      unit: 'temp',
      key: 'dewPoint',
    },
    { measurement: 'UV', icon: 'mdi-sun-wireless-outline', unit: 'uv', key: 'uv' },
  ])

  settingsStore.$subscribe(() => {
    currentUnits.value = units.calcUnits()
    // calc measurements
    displayCurrentMeasurements.value = calcCurrentWeather(
      props.device.current_weather,
      currentUnits.value,
    )
  })

  const connectionState = computed(() => getConnectionState(props.device))
  // The station is not reporting: its last reading is history, not weather
  const isStale = computed(() => connectionState.value !== 'online')
  const isLowQod = computed(() => isLowQodStation(props.device))
  const lastReportedDate = computed(() => getLastReportedDate(props.device))

  const findNearby = () => {
    emits('findNearby')
  }

  const hasPartialData = computed(() => {
    return hasPartialObservationData(props.device.current_weather)
  })

  const calcedLastUpdated = computed(() => {
    return isBrowserLocaleClockType24h(nav) === true
      ? `Last updated on ${
          props?.device?.current_weather?.timestamp
            ? dayjs
                .tz(
                  dayjs(props.device.current_weather.timestamp),
                  dayjs.tz.guess(),
                )
                .format('MMM DD, YYYY, HH:mm')
            : '-'
        }`
      : `Last updated on ${
          props?.device?.current_weather?.timestamp
            ? dayjs
                .tz(
                  dayjs(props.device.current_weather.timestamp),
                  dayjs.tz.guess(),
                )
                .format('MMM DD, YYYY, hh:mm A')
            : '-'
        }`
  })

  const isBrowserLocaleClockType24h = (languages: string | string[]) => {
    if (!languages) {
      languages = []
    }
    const hr = new Intl.DateTimeFormat(languages, { hour: 'numeric' }).format()
    return Number.isInteger(Number(hr))
  }

  const openWindow = () => {
    emits('openWindow', 2)
    trackGAevent('deviceObservationsClickOnDownloadButton')
  }

</script>

<template>
  <div>
    <!-- Gateway connected, outdoor sensor silent -->
    <VSheet
      v-if="connectionState === 'gateway_only'"
      color="warningTint"
      rounded="xl"
      class="mx-4 mt-4 pa-4 d-flex ga-3"
    >
      <VIcon color="warning" size="22" class="flex-shrink-0">
        mdi-router-wireless
      </VIcon>
      <div>
        <div class="text-body-2 font-weight-bold">{{ GATEWAY_ONLY_LABEL }}</div>
        <div class="text-caption mt-1">{{ GATEWAY_ONLY_TOOLTIP }}</div>
      </div>
    </VSheet>

    <h5
      :class="[
        'd-flex justify-space-between align-center mb-4 mx-4 mt-4',
        'text-body-1 text-darkestBlue font-weight-bold',
      ]"
    >
      <span>{{ isStale ? 'Last reported reading' : 'Latest Weather' }}</span>
      <span
        v-if="isStale && lastReportedDate"
        class="text-caption text-darkGrey font-weight-regular"
      >
        {{ lastReportedDate }}
      </span>
      <VChip
        v-else-if="isLowQod"
        size="small"
        color="warning"
        variant="tonal"
        class="font-weight-bold"
      >
        Below quality bar
      </VChip>
    </h5>
    <div
      v-if="!hasPartialData"
      :class="[
        'ma-4 rounded-xl',
        'bg-layer1 pa-5',
        'd-flex ga-4 justify-space-between align-center',
      ]"
    >
      <CellsWidgetsNoDataIcon />
      <div>
        <h5 class="text-h6 font-weight-bold">No Data</h5>
        <p class="text-subtitle-2">
          No readings are available from this station right now.
        </p>
      </div>
    </div>
    <VCard
      v-if="hasPartialData"
      rounded="xl"
      class="ma-4 mt-2 pb-4"
      :class="{ 'reading-muted': isStale || isLowQod }"
      elevation="0"
      color="layer1"
    >
      <VCardText class="pa-0 pb-0">
        <VSheet
          color="top"
          rounded="xl"
          class="pl-0 pt-4 pb-2 mb-4"
          elevation="1"
        >
          <VRow class="ma-0 pa-0">
            <VCol class="pr-0 pl-0 pt-0 pb-0" align-self="center">
              <!---------------------------- Lottie Icon ------------------------------->
              <div class="d-flex justify-center">
                <client-only>
                  <Vue3Lottie
                    :animation-data="index[displayCurrentMeasurements.lottie]"
                    :height="display.smAndDown ? 50 : 70"
                    :width="display.smAndDown ? 50 : 70"
                  />
                </client-only>
              </div>
              <!---------------------------- Temp ------------------------------->
              <div
                class="text-h3 font-weight-bold d-flex justify-center align-baseline"
              >
                <span class="text-text">
                  {{ displayCurrentMeasurements.temp }}
                </span>
                <span class="text-h5 text-text">{{ currentUnits.temp }}</span>
              </div>
              <!---------------------------- Feels like ------------------------------->
              <div class="text-caption d-flex align-center justify-center">
                <span class="text-darkestBlue">
                  {{ feelsLikeStaticText }}
                </span>
                <span class="text-subtitle-1 pl-2 text-text">
                  {{ displayCurrentMeasurements.feels_like }}
                  <span class="text--text">
                    {{ currentUnits.temp }}
                  </span>
                </span>
              </div>
            </VCol>

            <VCol sm="6" md="6" xs="6" class="pa-0">
              <!---------------------------- Loop in measurements ------------------------------->
              <VRow
                v-for="measurement in measurements"
                :key="measurement.key"
                class="ma-0 pa-0"
              >
                <DetailsCardMeasurement
                  :measurement-metadata="measurement"
                  :unit="currentUnits[measurement.unit]"
                  :device-measurement-value="
                    displayCurrentMeasurements[measurement.key]
                  "
                  :wind-dir-conditional-rendering="
                    measurement.key === 'windSpeed' ||
                    measurement.key === 'windGust'
                      ? {
                          value: displayCurrentMeasurements.windDir,
                          unit: currentUnits.windDir,
                        }
                      : { value: '', currentUnits: '' }
                  "
                />
              </VRow>
            </VCol>
          </VRow>
        </VSheet>
        <VSheet rounded="xl-b" class="pt-2" color="layer1">
          <VRow class="pa-0 ma-0">
            <VCol sm="6" md="6" xs="6" class="pa-0">
              <VRow
                v-for="measurement in measurements2"
                :key="measurement.key"
                class="ma-0 pa-0"
              >
                <DetailsCardMeasurement
                  class="text-truncate"
                  :measurement-metadata="measurement"
                  :unit="currentUnits[measurement.unit]"
                  :device-measurement-value="
                    displayCurrentMeasurements[measurement.key]
                  "
                  :wind-dir-conditional-rendering="
                    measurement.key === 'windSpeed' ||
                    measurement.key === 'windGust'
                      ? {
                          value: displayCurrentMeasurements.windDir,
                          unit: currentUnits.windDir,
                        }
                      : { value: '', currentUnits: '' }
                  "
                />
              </VRow>
            </VCol>
            <VCol sm="6" md="6" xs="6" class="pa-0">
              <VRow
                v-for="measurement in measurements3"
                :key="measurement.key"
                class="ma-0 pa-0"
              >
                <DetailsCardMeasurement
                  class="text-truncate"
                  :measurement-metadata="measurement"
                  :unit="currentUnits[measurement.unit]"
                  :device-measurement-value="
                    displayCurrentMeasurements[measurement.key]
                  "
                  :wind-dir-conditional-rendering="
                    measurement.key === 'windSpeed' ||
                    measurement.key === 'windGust'
                      ? {
                          value: displayCurrentMeasurements.windDir,
                          unit: currentUnits.windDir,
                        }
                      : { value: '', currentUnits: '' }
                  "
                />
              </VRow>
            </VCol>
          </VRow>
          <div class="d-flex justify-end px-5 pt-5 text-darkGrey">
            {{ calcedLastUpdated }}
          </div>
        </VSheet>
      </VCardText>
    </VCard>

    <!-- Stale reading: say so, and route the visitor to live data -->
    <div
      v-if="isStale && hasPartialData"
      class="mx-4 mb-4 text-caption text-darkGrey"
    >
      This reading is historical, not current conditions.
      <a
        v-if="connectionState === 'gateway_only'"
        href="#"
        class="commercial-link text-primary font-weight-bold ml-1"
        @click.prevent="findNearby"
      >
        Find nearest live station →
      </a>
    </div>
    <div
      v-else-if="isLowQod && hasPartialData"
      class="mx-4 mb-4 text-caption text-darkGrey"
    >
      Readings are shown for reference only and are not used in forecasts.
    </div>

    <OfflineStationCta
      v-if="connectionState === 'offline'"
      @find-nearby="findNearby"
    />
    <NearbyQualityStationsCard v-if="isLowQod" @find-nearby="findNearby" />

    <FactLink
      class="mx-4 mt-4"
      :lat="props.device.cellCenter?.lat"
      :lon="props.device.cellCenter?.lon"
      :cell-index="props.device.cellIndex"
    />

    <Forecast :device="props.device" :show-pro="!isLowQod" />

  </div>
</template>
