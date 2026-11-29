<script setup lang="ts">
  import { shopUrl } from '~/utils/commercial'

  const SHOP_URL = shopUrl('offline_station')
</script>

<template>
  <div class="mx-4 d-flex flex-column ga-4">
    <VSheet color="top" rounded="xl" class="commercial-card pa-4">
      <div class="commercial-kicker text-primary">
        This cell needs a live station
      </div>
      <div class="text-body-1 font-weight-bold mt-1">
        Deploy a live station in this cell
      </div>
      <div class="text-caption text-darkGrey mt-1">
        Put hyperlocal weather back on the map here and get a forecast tuned to
        your exact location.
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
  </div>
</template>
