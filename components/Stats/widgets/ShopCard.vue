<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import h2StationImg from '~/assets/h2-station.webp'
  import { shopUrl } from '~/utils/commercial'

  const { trackGAevent } = useGAevents()

  const display = ref(useDisplay())

  const STATIONS_URL = shopUrl('stats_card')
  const APPS_URL =
    'https://weatherxm.com/data/?utm_source=explorer&utm_medium=stats_hardware_apps'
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

    <div class="station-hero-frame mt-3 d-flex align-center justify-center">
      <img
        :src="h2StationImg"
        alt="WeatherXM H2 Weather Station"
        class="station-hero-img"
      />
    </div>

    <VBtn
      :href="STATIONS_URL"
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
      Compare WeatherXM Stations →
    </VBtn>

    <a
      :href="APPS_URL"
      target="_blank"
      rel="noopener"
      class="fleet-breakdown-link d-flex align-center justify-space-between mt-3 pt-3 text-decoration-none"
    >
      <span class="text-caption font-weight-medium text-primary">
        Explore live station data anywhere — free on Web &amp; Mobile.
      </span>
      <VIcon size="15" color="primary" class="flex-shrink-0 ml-2">
        mdi-arrow-top-right
      </VIcon>
    </a>

    <NuxtLink
      to="/stats/stations-growth"
      class="fleet-breakdown-link d-flex align-center justify-space-between mt-3 pt-3 text-decoration-none"
    >
      <span class="text-caption font-weight-medium text-text">
        View fleet breakdown by station model
      </span>
      <VIcon size="16" color="primary">mdi-chevron-right</VIcon>
    </NuxtLink>
  </VSheet>
</template>

<style scoped>
  .station-hero-frame {
    border-radius: 12px;
    padding: 14px 16px 10px;
    background: radial-gradient(
      circle at 50% 45%,
      rgba(138, 179, 255, 0.14) 0%,
      rgba(148, 163, 184, 0.04) 68%,
      transparent 100%
    );
    border: 1px solid rgba(148, 163, 184, 0.14);
  }

  .station-hero-img {
    width: 100%;
    max-width: 196px;
    height: auto;
    object-fit: contain;
    filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.35));
  }

  .fleet-breakdown-link {
    border-top: 1px solid rgba(148, 163, 184, 0.16);
    opacity: 0.9;
    transition: opacity 0.15s ease;
  }

  .fleet-breakdown-link:hover {
    opacity: 1;
  }
</style>
