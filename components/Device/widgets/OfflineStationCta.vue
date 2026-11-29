<script setup lang="ts">
  import { shopUrl } from '~/utils/commercial'

  const emits = defineEmits(['findNearby'])

  const SHOP_URL = shopUrl('offline_station')
</script>

<template>
  <div class="mx-4 d-flex flex-column ga-4">
    <VSheet
      color="layer1"
      rounded="xl"
      class="pa-4 d-flex align-center justify-space-between ga-3"
    >
      <div>
        <div class="text-body-2 font-weight-bold">Need current conditions?</div>
        <div class="text-caption text-darkGrey">
          Live stations are reporting nearby.
        </div>
      </div>
      <a
        href="#"
        class="commercial-link text-primary text-body-2 font-weight-bold text-right"
        @click.prevent="emits('findNearby')"
      >
        Find nearest live station →
      </a>
    </VSheet>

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
        Shop D1 ($199) or H2 ($189) →
      </VBtn>
    </VSheet>
  </div>
</template>
