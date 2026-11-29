<script setup lang="ts">
  import StationPriceTiles from '~/components/common/StationPriceTiles.vue'
  import { proUrl, shopUrl } from '~/utils/commercial'

  interface Props {
    // Cell address as shown in the header, e.g. "Darmstadt, DE"
    cellAddress?: string
  }

  const props = withDefaults(defineProps<Props>(), { cellAddress: '' })

  const SHOP_URL = shopUrl('empty_cell')
  const PRO_URL = proUrl('empty_cell')

  const BENEFITS = [
    'Real-time weather from your own rooftop',
    'A forecast tuned to your exact location',
    'Your station appears live on this map for everyone',
  ]

  const city = computed(() => {
    const name = props.cellAddress.split(',')[0].trim()
    return name && name !== '-' ? name : 'this area'
  })
</script>

<template>
  <div class="d-flex flex-column ga-4">
    <VSheet color="top" rounded="xl" class="commercial-card pa-4">
      <div class="d-flex align-start ga-3">
        <VIcon color="primary" size="40" class="flex-shrink-0">
          mdi-hexagon-outline
        </VIcon>
        <div>
          <div class="text-caption text-darkGrey font-weight-bold">
            No live station in this area yet
          </div>
          <div class="text-h6 font-weight-bold" style="line-height: 1.25">
            Be the first to cover {{ city }}
          </div>
        </div>
      </div>

      <div class="d-flex flex-column ga-1 mt-3">
        <div
          v-for="benefit in BENEFITS"
          :key="benefit"
          class="d-flex align-start ga-2 text-body-2"
        >
          <VIcon size="16" color="success" class="mt-1">mdi-check</VIcon>
          {{ benefit }}
        </div>
      </div>

      <StationPriceTiles detailed class="mt-4" />

      <VBtn
        :href="SHOP_URL"
        target="_blank"
        rel="noopener"
        color="primary"
        block
        flat
        rounded="lg"
        size="large"
        class="text-none font-weight-bold mt-4"
      >
        Shop WeatherXM Stations →
      </VBtn>
    </VSheet>

    <VSheet
      color="layer1"
      rounded="xl"
      class="pa-4 d-flex align-center justify-space-between ga-3"
    >
      <div>
        <div class="text-body-2 font-weight-bold">
          Need data for this area today?
        </div>
        <div class="text-caption text-darkGrey">
          Forecasts and API via WeatherXM Pro.
        </div>
      </div>
      <a
        :href="PRO_URL"
        target="_blank"
        rel="noopener"
        class="commercial-link text-primary text-body-2 font-weight-bold"
      >
        Explore Pro →
      </a>
    </VSheet>
  </div>
</template>
