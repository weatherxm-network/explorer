<script setup lang="ts">
  import { computed } from 'vue'
  import { useMapboxStore } from '~/stores/mapboxStore'
  import { useMapControlsStore } from '~/stores/mapControlsStore'

  const mapboxStore = useMapboxStore()
  const mapControlsStore = useMapControlsStore()

  const photosOnly = computed({
    get: () => mapboxStore.getPhotosOnly,
    set: (val: boolean | null) => mapboxStore.setPhotosOnly(val === true),
  })

  // The filter narrows the cells overlay, which is hidden in other modes
  const isAvailable = computed(
    () => mapControlsStore.getOverlayMode === 'capacity_quality',
  )
</script>

<template>
  <div class="PhotosFilter" :class="{ 'is-disabled': !isAvailable }">
    <div class="PhotosFilter__text">
      <div class="PhotosFilter__title">
        <VIcon size="16" class="mr-1">mdi-camera-outline</VIcon>
        Stations with photos
      </div>
      <div class="PhotosFilter__hint">
        {{
          isAvailable
            ? 'Show only cells with verified station photos'
            : 'Available in the Data Quality + Capacity layer'
        }}
      </div>
    </div>
    <VSwitch
      v-model="photosOnly"
      :disabled="!isAvailable"
      color="primary"
      density="compact"
      hide-details
      inset
      aria-label="Show only cells with station photos"
    />
  </div>
</template>

<style scoped lang="scss">
  .PhotosFilter {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--controls-surface-strong, #f7f8fa);
    border: 1px solid var(--controls-border, rgba(0, 0, 0, 0.08));
    border-radius: 12px;
    padding: 6px 10px;

    &.is-disabled {
      opacity: 0.7;
    }
  }

  .PhotosFilter__title {
    display: flex;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
    color: var(--controls-text, #1f2933);
  }

  .PhotosFilter__hint {
    font-size: 12px;
    color: var(--controls-muted, #6b7280);
  }
</style>
