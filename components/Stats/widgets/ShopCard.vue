<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import StationPriceTiles from '~/components/common/StationPriceTiles.vue'
  import { shopUrl } from '~/utils/commercial'

  const { trackGAevent } = useGAevents()

  const display = ref(useDisplay())

  const SHOP_URL = shopUrl('stats_card')
</script>

<template>
  <VSheet
    color="top"
    elevation="4"
    style="border-radius: 16px"
    class="commercial-card pa-4"
    :class="display.smAndDown ? 'mb-3' : 'mb-4'"
  >
    <div class="commercial-kicker text-primary">Hardware</div>
    <div class="text-body-1 font-weight-bold text-text mt-1">
      Deploy a WeatherXM Station
    </div>
    <div class="text-caption text-darkGrey mt-1">
      Real-time weather from your rooftop and a forecast tuned to your exact
      location.
    </div>

    <StationPriceTiles class="mt-3" />

    <VBtn
      :href="SHOP_URL"
      target="_blank"
      rel="noopener"
      color="primary"
      block
      flat
      rounded="lg"
      size="large"
      class="text-none font-weight-bold mt-3"
      @click="trackGAevent('clickOnOpenShop')"
    >
      Shop WeatherXM Stations →
    </VBtn>
  </VSheet>
</template>
