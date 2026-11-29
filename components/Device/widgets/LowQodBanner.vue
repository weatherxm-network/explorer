<template>
  <VSheet
    color="warningTint"
    rounded="xl"
    class="low-qod-banner pa-4 d-flex ga-3"
  >
    <VIcon color="warning" size="22" class="flex-shrink-0">
      mdi-alert-outline
    </VIcon>
    <div>
      <div class="text-body-2 font-weight-bold">
        Data from this station does not currently meet our quality bar
      </div>
      <div class="text-caption mt-1">
        Every WeatherXM station is scored daily. Readings that fall short are
        kept out of our forecasts and data products, so the forecasts you rely
        on stay accurate.
      </div>
    </div>
  </VSheet>
</template>

<style scoped>
  .low-qod-banner {
    border: 1px solid rgba(var(--v-theme-warning), 0.45);
  }
</style>
