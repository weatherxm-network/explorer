<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import { proUrl } from '~/utils/commercial'

  const display = ref(useDisplay())

  const PRO_URL = proUrl('stats_card')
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
      Need Enterprise Weather Data?
    </div>
    <div class="text-caption text-darkGrey mt-1">
      Station-tuned forecasts, historical data and API access for your sites.
    </div>
    <VBtn
      :href="PRO_URL"
      target="_blank"
      rel="noopener"
      variant="outlined"
      color="primary"
      block
      rounded="lg"
      class="text-none font-weight-bold mt-3"
    >
      Explore WeatherXM Pro →
    </VBtn>
  </VSheet>
</template>
