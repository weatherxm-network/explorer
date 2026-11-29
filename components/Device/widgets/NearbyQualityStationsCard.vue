<script setup lang="ts">
  const emits = defineEmits(['findNearby'])
</script>

<template>
  <VSheet color="layer1" rounded="xl" class="mx-4 pa-4">
    <div class="text-body-2 font-weight-bold">
      Looking for reliable data in this area?
    </div>
    <div class="text-caption text-darkGrey mt-1">
      Nearby stations that pass our quality bar power WeatherXM forecasts.
    </div>
    <VBtn
      variant="outlined"
      color="primary"
      block
      rounded="lg"
      class="text-none font-weight-bold mt-3"
      @click="emits('findNearby')"
    >
      View high-quality stations nearby →
    </VBtn>
  </VSheet>
</template>
