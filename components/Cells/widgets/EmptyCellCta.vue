<script setup lang="ts">
  import h2StationImg from '~/assets/h2-station.webp'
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

      <div class="empty-cell-hero mt-4 d-flex align-center justify-center">
        <img
          :src="h2StationImg"
          alt="WeatherXM H2 Weather Station"
          class="empty-cell-hero__img"
        />
      </div>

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
        Compare WeatherXM Stations →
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
        Get the Pro API →
      </a>
    </VSheet>
  </div>
</template>

<style scoped>
  .empty-cell-hero {
    border-radius: 12px;
    padding: 12px 16px 8px;
    background: radial-gradient(
      circle at 50% 45%,
      rgba(138, 179, 255, 0.14) 0%,
      rgba(148, 163, 184, 0.04) 68%,
      transparent 100%
    );
    border: 1px solid rgba(148, 163, 184, 0.14);
  }

  .empty-cell-hero__img {
    width: 100%;
    max-width: 196px;
    height: auto;
    object-fit: contain;
    filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.35));
  }
</style>
