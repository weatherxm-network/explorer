<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import TooltipComponent from '~/components/common/TooltipComponent.vue'
  import type { NetworkStatsResponse } from '../types/stats'

  interface Props {
    health?: NetworkStatsResponse['net_health']
    photos?: NetworkStatsResponse['photos']
  }

  const props = withDefaults(defineProps<Props>(), {
    health: () => ({
      network_avg_qod: 0,
      network_uptime: 0,
      health_30days_graph: [],
      active_stations: 0,
      high_quality_stations: 0,
    }),
    photos: undefined,
  })

  const { trackGAevent } = useGAevents()
  const display = ref(useDisplay())

  const formatter = new Intl.NumberFormat('en-GB', {})

  const netHealthCardTitle = ref('Network Health')
  const netHealthTooltipTitle = ref('Network Health')
  const netHealthTooltipText = ref(
    'Overall performance and data reliability across active WeatherXM stations worldwide.',
  )

  const dataQualityLabel = ref('NETWORK DATA QUALITY')
  const dataQualityTooltipTitle = ref('Network Data Quality')
  const dataQualityTooltipText = ref(
    'Average data quality score across active stations over the last 24 hours, validated against meteorological models, neighboring stations, and sensor health checks.',
  )

  const activeStationsLabel = ref('ACTIVE STATIONS')
  const activeStationsTooltipTitle = ref('Active Stations')
  const activeStationsTooltipText = ref(
    'Weather stations actively transmitting live meteorological observations to the WeatherXM network.',
  )

  const synopticStationsLabel = ref('SYNOPTIC STATIONS')
  const synopticStationsTooltipTitle = ref('Synoptic Stations')
  const synopticStationsTooltipText = ref(
    'Active stations achieving ≥87% data quality — meeting the accuracy and consistency standard for forecasting, analytics, and commercial use.',
  )

  const stationsWithPhotosLabel = ref('STATIONS WITH PHOTOS')
  const stationsWithPhotosTooltipTitle = ref('Stations with Photos')
  const stationsWithPhotosTooltipText = ref(
    'Stations with reviewed installation photos showing sensor placement and mounting setup. Open any station or use the map filter to inspect them.',
  )

  const stationPhotosLabel = ref('STATION PHOTOS')
  const stationPhotosTooltipTitle = ref('Station Photos')
  const stationPhotosTooltipText = ref(
    'Total reviewed installation photos across the network, evaluated for temperature, wind, precipitation, solar exposure, and mast setup.',
  )

  const responsiveTextStyles = computed(() => {
    return display.value.smAndDown
      ? { 'font-size': '1.35rem', 'font-weight': 700, 'line-height': '1.15' }
      : { 'font-size': '1.65rem', 'font-weight': 700, 'line-height': '1.15' }
  })

  const qodPercent = computed(() => {
    const val = Number(props.health.network_avg_qod ?? 0)
    return Math.max(0, Math.min(100, val))
  })

  const qodFormatted = computed(() => {
    return new Intl.NumberFormat('en-GB', {
      maximumFractionDigits: 1,
      trailingZeroDisplay: 'stripIfInteger',
    }).format(qodPercent.value)
  })

  const activeStations = computed(() =>
    formatter.format(props.health.active_stations ?? 0),
  )

  const synopticStations = computed(() =>
    formatter.format(props.health.high_quality_stations ?? 0),
  )

  const synopticPct = computed(() => {
    const active = props.health.active_stations ?? 0
    const synoptic = props.health.high_quality_stations ?? 0
    if (active <= 0) return 0
    return Math.round((synoptic / active) * 100)
  })

  const showVerifiedPhotos = computed(() => (props.photos?.total ?? 0) > 0)

  const verifiedPhotosTotal = computed(() =>
    formatter.format(props.photos?.total ?? 0),
  )

  const verifiedPhotoStations = computed(() =>
    formatter.format(props.photos?.stations_with_photos ?? 0),
  )

  const photoPctOfActive = computed(() => {
    const active = props.health.active_stations ?? 0
    const withPhotos = props.photos?.stations_with_photos ?? 0
    if (active <= 0 || withPhotos <= 0) return null
    return Math.round((withPhotos / active) * 100)
  })
</script>

<template>
  <VSheet
    color="top"
    style="border-radius: 16px"
    :class="display.smAndDown ? `mb-3` : `mb-4`"
    elevation="4"
  >
    <div
      class="px-2 pt-2 pb-2 text-body-2 d-flex align-center justify-space-between"
    >
      <div
        style="font-size: 1.094rem; font-weight: 700"
        class="text-text pl-2 pt-1"
      >
        {{ netHealthCardTitle }}
      </div>
      <div
        @mouseenter="trackGAevent('clickInfoIcon', { ITEM_ID: 'data_days' })"
        @click="trackGAevent('clickInfoIcon', { ITEM_ID: 'data_days' })"
      >
        <TooltipComponent
          :message="netHealthTooltipText"
          :container="'any'"
          :tooltip-title="netHealthTooltipTitle"
        />
      </div>
    </div>

    <div class="px-2 pb-2">
      <!-- Network Data Quality Hero Bar -->
      <VSheet
        class="px-4 py-3 mb-2"
        color="layer1"
        style="border-radius: 10px"
      >
        <div class="d-flex justify-space-between align-center mb-2">
          <div class="d-flex align-center ga-1">
            <span class="text-text text-caption font-weight-medium">
              {{ dataQualityLabel }}
            </span>
            <TooltipComponent
              :message="dataQualityTooltipText"
              :container="'any'"
              :tooltip-title="dataQualityTooltipTitle"
            />
          </div>
          <div
            class="text-rewardVeryHigh font-weight-bold"
            style="font-size: 1.45rem; line-height: 1.1"
          >
            {{ qodFormatted }}%
          </div>
        </div>
        <div class="net-health__bar-bg">
          <div
            class="net-health__bar-fill"
            :style="{ width: `${qodPercent}%` }"
          ></div>
        </div>
        <div class="text-darkGrey mt-2" style="font-size: 0.75rem">
          {{ synopticStations }} of {{ activeStations }} active stations ({{
            synopticPct
          }}%) meet synoptic-grade quality
        </div>
      </VSheet>

      <!-- Active & Synoptic Stations -->
      <VRow class="ma-0 pa-0">
        <VCol class="pa-0 ma-0 pr-1" cols="6">
          <VSheet
            class="px-3 pb-3 pt-3 h-100"
            color="layer1"
            style="border-radius: 10px"
          >
            <div class="d-flex justify-space-between align-center mb-2">
              <div class="text-text text-caption">
                {{ activeStationsLabel }}
              </div>
              <div
                @mouseenter="
                  trackGAevent('clickInfoIcon', { ITEM_ID: 'active_stations' })
                "
                @click="
                  trackGAevent('clickInfoIcon', { ITEM_ID: 'active_stations' })
                "
              >
                <TooltipComponent
                  :message="activeStationsTooltipText"
                  :container="'any'"
                  :tooltip-title="activeStationsTooltipTitle"
                />
              </div>
            </div>
            <div class="text-text" :style="responsiveTextStyles">
              {{ activeStations }}
            </div>
            <div class="text-darkGrey mt-1" style="font-size: 0.72rem">
              Reporting live
            </div>
          </VSheet>
        </VCol>

        <VCol class="pa-0 ma-0 pl-1" cols="6">
          <VSheet
            class="px-3 pb-3 pt-3 h-100"
            color="layer1"
            style="border-radius: 10px"
          >
            <div class="d-flex justify-space-between align-center mb-2">
              <div class="text-text text-caption">
                {{ synopticStationsLabel }}
              </div>
              <div
                @mouseenter="
                  trackGAevent('clickInfoIcon', {
                    ITEM_ID: 'data_quality_score',
                  })
                "
                @click="
                  trackGAevent('clickInfoIcon', {
                    ITEM_ID: 'data_quality_score',
                  })
                "
              >
                <TooltipComponent
                  :message="synopticStationsTooltipText"
                  :container="'any'"
                  :tooltip-title="synopticStationsTooltipTitle"
                />
              </div>
            </div>
            <div class="text-text" :style="responsiveTextStyles">
              {{ synopticStations }}
            </div>
            <div class="text-darkGrey mt-1" style="font-size: 0.72rem">
              {{ synopticPct }}% high-quality
            </div>
          </VSheet>
        </VCol>
      </VRow>

      <!-- Stations with Photos & Station Photos -->
      <VRow v-if="showVerifiedPhotos" class="ma-0 pa-0 mt-2">
        <VCol class="pa-0 ma-0 pr-1" cols="6">
          <VSheet
            class="px-3 pb-3 pt-3 h-100 net-health__photo-tile"
            color="layer1"
            style="border-radius: 10px"
          >
            <div class="d-flex justify-space-between align-center mb-2">
              <div class="text-text text-caption">
                {{ stationsWithPhotosLabel }}
              </div>
              <TooltipComponent
                :message="stationsWithPhotosTooltipText"
                :container="'any'"
                :tooltip-title="stationsWithPhotosTooltipTitle"
              />
            </div>
            <div class="text-text" :style="responsiveTextStyles">
              {{ verifiedPhotoStations }}
            </div>
            <div
              v-if="photoPctOfActive !== null"
              class="text-primary mt-1"
              style="font-size: 0.72rem"
            >
              {{ photoPctOfActive }}% of active fleet
            </div>
          </VSheet>
        </VCol>

        <VCol class="pa-0 ma-0 pl-1" cols="6">
          <VSheet
            class="px-3 pb-3 pt-3 h-100 net-health__photo-tile"
            color="layer1"
            style="border-radius: 10px"
          >
            <div class="d-flex justify-space-between align-center mb-2">
              <div class="text-text text-caption">
                {{ stationPhotosLabel }}
              </div>
              <TooltipComponent
                :message="stationPhotosTooltipText"
                :container="'any'"
                :tooltip-title="stationPhotosTooltipTitle"
              />
            </div>
            <div class="text-text" :style="responsiveTextStyles">
              {{ verifiedPhotosTotal }}
            </div>
            <div class="text-primary mt-1" style="font-size: 0.72rem">
              Deployment-reviewed
            </div>
          </VSheet>
        </VCol>
      </VRow>
    </div>
  </VSheet>
</template>

<style scoped>
  .net-health__bar-bg {
    height: 7px;
    border-radius: 999px;
    background: rgba(128, 140, 170, 0.25);
    overflow: hidden;
  }

  .net-health__bar-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #3b82f6, #22c55e);
    transition: width 0.35s ease;
  }

  .net-health__photo-tile {
    border: 1px solid rgba(59, 130, 246, 0.32);
  }
</style>
