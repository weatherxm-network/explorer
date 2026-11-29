<script setup lang="ts">
  import { STATION_PRICES } from '~/utils/commercial'

  interface Props {
    // Show the one-line product description under each name
    detailed?: boolean
  }

  withDefaults(defineProps<Props>(), { detailed: false })

  const products = [
    {
      ...STATION_PRICES.d1,
      icon: 'mdi-wifi',
      description: 'Plug-and-play over home Wi-Fi, 4" touch display',
    },
    {
      ...STATION_PRICES.h2,
      icon: 'mdi-access-point',
      description: 'All-in-one, 2–10 km long-range LoRaWAN link',
    },
  ]
</script>

<template>
  <div class="d-flex ga-2">
    <VSheet
      v-for="product in products"
      :key="product.name"
      color="layer1"
      rounded="lg"
      class="station-price-tile pa-3"
    >
      <div class="d-flex align-center ga-1 text-body-2 font-weight-bold">
        <VIcon size="16" color="primary">{{ product.icon }}</VIcon>
        {{ product.name }}
      </div>
      <div v-if="detailed" class="text-caption text-darkGrey mt-1">
        {{ product.description }}
      </div>
      <div class="text-h6 font-weight-bold mt-1">{{ product.price }}</div>
    </VSheet>
  </div>
</template>

<style scoped>
  .station-price-tile {
    flex: 1 1 0;
    min-width: 0;
    border: 1px solid rgba(var(--v-theme-outline), 0.25);
  }
</style>
