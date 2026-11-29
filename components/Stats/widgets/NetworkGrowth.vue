<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import { ref, computed, onMounted } from 'vue'
  import TooltipComponent from '~/components/common/TooltipComponent.vue'
  import { useMapboxStore } from '~/stores/mapboxStore'
  import wxmApi from '~/api/wxmApi'
  import type { NetworkStatsResponse } from '../types/stats'

  interface Props {
    growth?: NetworkStatsResponse['net_growth']
  }

  const props = withDefaults(defineProps<Props>(), {
    growth: () => ({
      last_30days: 0,
      last_30days_graph: [],
      network_scale_up: 0,
      network_size: 0,
    }),
  })

  const display = ref(useDisplay())
  const mapboxStore = useMapboxStore()
  const formatter = new Intl.NumberFormat('en-GB', {})

  const cardTitle = ref('Network Coverage')
  const deployedLabel = ref('DEPLOYED STATIONS')
  const deployedTooltipTitle = ref('Deployed Stations')
  const deployedTooltipText = ref(
    'Total WeatherXM stations deployed and onboarded worldwide to date.',
  )

  const hexCellsLabel = ref('ACTIVE HEX CELLS')
  const hexCellsTooltipTitle = ref('Active Hex Cells')
  const hexCellsTooltipText = ref(
    'Distinct geographic cells worldwide with deployed WeatherXM coverage, including how many cells have deployment-reviewed station photos.',
  )

  const responsiveTextStyles = computed(() => {
    return display.value.smAndDown
      ? { 'font-size': '1.35rem', 'font-weight': 700, 'line-height': '1.15' }
      : { 'font-size': '1.65rem', 'font-weight': 700, 'line-height': '1.15' }
  })

  const deployedStations = computed(() =>
    formatter.format(props.growth.network_size ?? 0),
  )

  const cellFeatures = computed(
    () => mapboxStore.getCollections?.cellsCollection?.features ?? [],
  )

  const fallbackTotalCells = ref(0)
  const fallbackCellsWithPhotos = ref(0)

  onMounted(async () => {
    if (cellFeatures.value.length > 0) return
    try {
      const cells = await wxmApi.getCells()
      if (Array.isArray(cells)) {
        fallbackTotalCells.value = cells.length
        fallbackCellsWithPhotos.value = cells.reduce(
          (acc, cell) =>
            acc + (Number(cell?.stations_with_photos ?? 0) > 0 ? 1 : 0),
          0,
        )
      }
    } catch {
      // Non-fatal: store will populate once map loads
    }
  })

  const totalCellsCount = computed(
    () => cellFeatures.value.length || fallbackTotalCells.value,
  )

  const cellsWithPhotosCount = computed(() => {
    if (cellFeatures.value.length > 0) {
      return cellFeatures.value.reduce((acc, feature) => {
        const count = Number(feature?.properties?.stations_with_photos ?? 0)
        return count > 0 ? acc + 1 : acc
      }, 0)
    }
    return fallbackCellsWithPhotos.value
  })

  const activeHexCellsFormatted = computed(() =>
    totalCellsCount.value > 0 ? formatter.format(totalCellsCount.value) : '—',
  )

  const cellsWithPhotosFormatted = computed(() =>
    formatter.format(cellsWithPhotosCount.value),
  )
</script>

<template>
  <VSheet
    color="top"
    style="border-radius: 16px"
    :class="display.smAndDown ? `mb-3` : `mb-4`"
    elevation="4"
  >
    <div
      class="pl-2 pt-2 pr-2 pb-2 text-body-2 d-flex align-center justify-space-between"
    >
      <div
        style="font-size: 1.094rem; font-weight: 700"
        class="text-text text-decoration-underline pl-2 pt-1 cursor-pointer"
        @click="() => navigateTo('/stats/stations-growth')"
      >
        {{ cardTitle }}

        <i
          class="fa fa-chevron-right text-primary ml-2 mr-4"
          style="font-size: 1.05rem"
        ></i>
      </div>
    </div>

    <VRow class="px-2 pb-2 ma-0">
      <VCol class="pa-0 ma-0 pr-1" cols="6">
        <VSheet
          class="px-3 pb-3 pt-3 h-100"
          color="layer1"
          style="border-radius: 10px"
        >
          <div class="d-flex justify-space-between align-center mb-2">
            <div class="text-text text-caption">{{ deployedLabel }}</div>
            <TooltipComponent
              :message="deployedTooltipText"
              :container="'any'"
              :tooltip-title="deployedTooltipTitle"
            />
          </div>
          <div class="text-text" :style="responsiveTextStyles">
            {{ deployedStations }}
          </div>
          <div class="text-darkGrey mt-1" style="font-size: 0.72rem">
            All-time onboarded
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
            <div class="text-text text-caption">{{ hexCellsLabel }}</div>
            <TooltipComponent
              :message="hexCellsTooltipText"
              :container="'any'"
              :tooltip-title="hexCellsTooltipTitle"
            />
          </div>
          <div class="text-text" :style="responsiveTextStyles">
            {{ activeHexCellsFormatted }}
          </div>
          <div
            v-if="cellsWithPhotosCount > 0"
            class="text-darkGrey mt-1"
            style="font-size: 0.72rem"
          >
            {{ cellsWithPhotosFormatted }} cells with photos
          </div>
          <div v-else class="text-darkGrey mt-1" style="font-size: 0.72rem">
            Global coverage
          </div>
        </VSheet>
      </VCol>
    </VRow>
  </VSheet>
</template>
