<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import { factHomeUrl, proUrl } from '~/utils/commercial'

  const display = ref(useDisplay())

  const PRO_URL = proUrl('stats_card')
  const FACT_URL = factHomeUrl('stats_card')
</script>

<template>
  <VSheet
    color="top"
    elevation="4"
    style="border-radius: 16px"
    class="pa-4"
    :class="display.smAndDown ? 'mb-3' : 'mb-4'"
  >
    <div class="text-body-1 font-weight-bold text-text">
      Need Enterprise Data or Forecast Analytics?
    </div>
    <div class="text-caption text-darkGrey mt-1">
      Station-tuned forecasts, historical APIs, and 2025 global forecast
      accuracy benchmarks across 8,927 stations.
    </div>
    <div class="d-flex flex-column ga-2 mt-3">
      <VBtn
        :href="PRO_URL"
        target="_blank"
        rel="noopener"
        variant="flat"
        color="primary"
        block
        rounded="lg"
        class="text-none font-weight-bold"
      >
        Explore WeatherXM Pro →
      </VBtn>
      <VBtn
        :href="FACT_URL"
        target="_blank"
        rel="noopener"
        variant="outlined"
        color="primary"
        block
        rounded="lg"
        class="text-none font-weight-bold"
      >
        Compare Models on FACT
        <VIcon end size="16">mdi-arrow-top-right</VIcon>
      </VBtn>
    </div>
  </VSheet>
</template>
