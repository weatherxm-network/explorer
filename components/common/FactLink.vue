<script setup lang="ts">
  import { factCellUrl } from '~/utils/commercial'

  interface Props {
    lat?: number | null
    lon?: number | null
    cellIndex?: string | null
  }

  const props = defineProps<Props>()

  const href = computed(() => {
    if (
      typeof props.lat !== 'number' ||
      typeof props.lon !== 'number' ||
      !props.cellIndex
    ) {
      return null
    }
    return factCellUrl(props.lat, props.lon, props.cellIndex)
  })
</script>

<template>
  <div v-if="href" class="text-caption text-darkGrey">
    How accurate were forecasts here in 2025?
    <a
      :href="href"
      target="_blank"
      rel="noopener"
      class="text-primary font-weight-bold text-decoration-none"
    >
      Compare on FACT
      <VIcon size="12">mdi-arrow-top-right</VIcon>
    </a>
  </div>
</template>
