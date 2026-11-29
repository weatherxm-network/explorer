<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import { ref, computed, onMounted } from 'vue'
  import StatLabelTooltip from './StatLabelTooltip.vue'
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
  const deployedTooltipText = ref(
    'Total WeatherXM stations deployed and onboarded worldwide to date.',
  )

  const hexCellsLabel = ref('COVERED HEX CELLS')
  const hexCellsTooltipText = ref(
    'Distinct geographic cells worldwide with at least one deployed WeatherXM station.',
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
  const fallbackActiveCells = ref(0)
  const fallbackPhotoCells = ref(0)

  onMounted(async () => {
    if (cellFeatures.value.length > 0) return
    try {
      const cells = await wxmApi.getCells()
      if (Array.isArray(cells)) {
        fallbackTotalCells.value = cells.length
        fallbackActiveCells.value = cells.reduce(
          (acc, cell) =>
            acc + (Number(cell?.active_device_count ?? 0) > 0 ? 1 : 0),
          0,
        )
        fallbackPhotoCells.value = cells.reduce(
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

  const activeCellsCount = computed(() => {
    if (cellFeatures.value.length > 0) {
      return cellFeatures.value.reduce((acc, feature) => {
        const count = Number(feature?.properties?.active_device_count ?? 0)
        return count > 0 ? acc + 1 : acc
      }, 0)
    }
    return fallbackActiveCells.value
  })

  const photoCellsCount = computed(() => {
    if (cellFeatures.value.length > 0) {
      return cellFeatures.value.reduce((acc, feature) => {
        const count = Number(feature?.properties?.stations_with_photos ?? 0)
        return count > 0 ? acc + 1 : acc
      }, 0)
    }
    return fallbackPhotoCells.value
  })

  const coveredHexCellsFormatted = computed(() =>
    totalCellsCount.value > 0 ? formatter.format(totalCellsCount.value) : '—',
  )

  const percentOfCovered = (count: number) =>
    totalCellsCount.value > 0
      ? Math.min(100, (count / totalCellsCount.value) * 100)
      : 0

  const coverageRows = computed(() => {
    const totalFmt = formatter.format(totalCellsCount.value)
    const rows = [
      {
        label: 'Cells with an active station',
        value: `${formatter.format(activeCellsCount.value)} / ${totalFmt}`,
        percent: percentOfCovered(activeCellsCount.value),
        color: 'rewardVeryHigh',
      },
    ]
    if (photoCellsCount.value > 0) {
      rows.push({
        label: 'Cells with station photos',
        value: `${formatter.format(photoCellsCount.value)} / ${totalFmt}`,
        percent: percentOfCovered(photoCellsCount.value),
        color: 'primary',
      })
    }
    return rows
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
      class="pl-2 pt-2 pr-2 pb-2 text-body-2 d-flex align-center justify-space-between"
    >
      <div
        style="font-size: 1.094rem; font-weight: 700"
        class="text-text pl-2 pt-1"
      >
        {{ cardTitle }}
      </div>
    </div>

    <VRow class="px-2 pb-2 ma-0">
      <VCol class="pa-0 ma-0 pr-1" cols="6">
        <VSheet
          class="px-3 pb-3 pt-3 h-100"
          color="layer1"
          style="border-radius: 10px"
        >
          <div class="mb-2">
            <StatLabelTooltip
              :label="deployedLabel"
              :description="deployedTooltipText"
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
          <div class="mb-2">
            <StatLabelTooltip
              :label="hexCellsLabel"
              :description="hexCellsTooltipText"
            />
          </div>
          <div class="text-text" :style="responsiveTextStyles">
            {{ coveredHexCellsFormatted }}
          </div>
          <div class="text-darkGrey mt-1" style="font-size: 0.72rem">
            Global coverage
          </div>
        </VSheet>
      </VCol>
    </VRow>

    <div v-if="totalCellsCount > 0" class="px-4 pb-4 pt-1">
      <div v-for="row in coverageRows" :key="row.label" class="mt-2">
        <div
          class="d-flex justify-space-between text-darkGrey mb-1"
          style="font-size: 0.75rem"
        >
          <span>{{ row.label }}</span>
          <span class="text-text font-weight-bold">{{ row.value }}</span>
        </div>
        <VProgressLinear
          :model-value="row.percent"
          :color="row.color"
          bg-color="mediumGrey"
          height="7"
          rounded
        />
      </div>
    </div>
  </VSheet>
</template>
