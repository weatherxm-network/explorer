<script setup lang="ts">
  import localStorage from '~/cache/localStorage'
  import { factBannerUrl } from '~/utils/commercial'

  const DISMISSED_KEY = 'fact_2025_banner_dismissed'

  const isVisible = ref(false)

  onMounted(() => {
    isVisible.value = localStorage.get(DISMISSED_KEY) !== true
  })

  const handleDismiss = () => {
    isVisible.value = false
    localStorage.set(DISMISSED_KEY, true)
  }
</script>

<template>
  <Transition name="fact-banner">
    <VSheet
      v-if="isVisible"
      color="top"
      elevation="8"
      rounded="xl"
      class="fact-banner pa-4"
    >
      <VBtn
        icon="mdi-close"
        variant="text"
        size="x-small"
        class="fact-banner__close"
        aria-label="Dismiss FACT banner"
        @click.stop="handleDismiss"
      />

      <div class="d-flex align-center ga-2 pr-6">
        <VIcon size="18" color="primary">mdi-trophy-outline</VIcon>
        <span class="commercial-kicker text-primary">New · WeatherXM FACT</span>
      </div>
      <div class="text-body-2 font-weight-bold text-text mt-2">
        2025 Forecast Benchmark (FACT)
      </div>
      <div class="fact-banner__text text-caption text-darkGrey mt-1">
        See which weather model won in your city across 8,927 stations.
      </div>
      <VBtn
        :href="factBannerUrl"
        target="_blank"
        rel="noopener"
        color="primary"
        block
        flat
        rounded="lg"
        size="small"
        class="text-none font-weight-bold mt-3"
      >
        See your city's winner
        <VIcon end size="14">mdi-arrow-top-right</VIcon>
      </VBtn>
    </VSheet>
  </Transition>
</template>

<style scoped>
  .fact-banner {
    position: absolute;
    right: 20px;
    top: 90px;
    z-index: 8;
    width: 300px;
    max-width: calc(100% - 40px);
    border: 1px solid rgba(var(--v-theme-outline), 0.25);
  }

  .fact-banner__close {
    position: absolute;
    right: 8px;
    top: 8px;
  }

  .fact-banner-enter-active,
  .fact-banner-leave-active {
    transition: all 0.28s cubic-bezier(0.19, 1, 0.22, 1);
  }

  .fact-banner-enter-from,
  .fact-banner-leave-to {
    opacity: 0;
    transform: translateX(18px);
  }

  /* Phones: stay clear of the search bar and keep the map visible */
  @media (max-width: 760px) {
    .fact-banner {
      right: 16px;
      top: 160px;
      width: 230px;
      padding: 12px !important;
    }

    .fact-banner__text {
      display: none;
    }
  }
</style>
