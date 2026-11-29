<script setup lang="ts">
  interface Props {
    label: string
    description: string
    labelClass?: string
    labelStyle?: string | Record<string, string | number>
  }

  withDefaults(defineProps<Props>(), {
    labelClass: 'text-text text-caption',
    labelStyle: undefined,
  })
</script>

<template>
  <VTooltip
    location="top"
    max-width="290"
    open-on-hover
    open-on-click
    :open-delay="60"
    content-class="pa-0 bg-transparent"
  >
    <template #activator="{ props: activatorProps }">
      <span
        v-bind="activatorProps"
        class="stat-label-tooltip d-inline-flex align-center ga-1"
      >
        <span :class="labelClass" :style="labelStyle">{{ label }}</span>
        <VIcon size="14" color="darkGrey" class="stat-label-tooltip__icon">
          mdi-information-outline
        </VIcon>
      </span>
    </template>
    <VSheet
      color="top"
      elevation="10"
      rounded="lg"
      class="pa-3 text-text text-caption stat-label-tooltip__card"
    >
      {{ description }}
    </VSheet>
  </VTooltip>
</template>

<style scoped>
  .stat-label-tooltip {
    cursor: help;
  }

  .stat-label-tooltip:hover .stat-label-tooltip__icon {
    opacity: 1;
  }

  .stat-label-tooltip__icon {
    opacity: 0.75;
    transition: opacity 0.15s ease;
  }

  .stat-label-tooltip__card {
    line-height: 1.45;
    border: 1px solid rgba(148, 163, 184, 0.25);
  }
</style>
