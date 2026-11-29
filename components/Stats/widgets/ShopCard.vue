<script setup lang="ts">
  import { useDisplay } from 'vuetify'
  import promoStationImg from '~/assets/StationImage.png'
  import { shopUrl } from '~/utils/commercial'

  const { trackGAevent } = useGAevents()

  const display = ref(useDisplay())

  const STATIONS_URL = shopUrl('stats_card')
  const APPS_URL =
    'https://weatherxm.com/data/?utm_source=explorer&utm_medium=stats_hardware_apps'

  const SELLING_POINTS = [
    'Real-time rooftop weather',
    'Hyperlocal station-tuned forecast',
    'Live on Explorer, Web & Mobile',
  ]
</script>

<template>
  <VCard
    :class="display.smAndDown ? 'pa-0 ma-0 mb-3' : 'pa-0 ma-0 mb-4'"
    style="border-radius: 16px"
    color="blueTint"
    elevation="4"
  >
    <VCardText class="pa-0 ma-0">
      <div class="px-4 pt-4 pb-1">
        <div
          class="text-primary"
          style="
            font-size: 0.7rem;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
          "
        >
          Hardware
        </div>
        <div
          class="text-text mt-1"
          style="font-size: 1.15rem; font-weight: 700; line-height: 1.25"
        >
          Deploy a WeatherXM Station
        </div>
      </div>

      <VRow class="ma-0 pa-0 px-4 pt-2 pb-3" align="center" justify="space-between">
        <VCol class="ma-0 pa-0 pr-2" cols="7">
          <div class="d-flex flex-column ga-2">
            <div
              v-for="point in SELLING_POINTS"
              :key="point"
              class="text-text d-flex align-start ga-2"
              style="font-size: 0.8rem; line-height: 1.3"
            >
              <VIcon size="16" color="rewardVeryHigh" class="mt-0.5 flex-shrink-0">
                mdi-check
              </VIcon>
              <span>{{ point }}</span>
            </div>
          </div>

          <VBtn
            :href="STATIONS_URL"
            target="_blank"
            rel="noopener"
            color="primary"
            flat
            rounded="lg"
            class="text-top text-none font-weight-bold mt-4 px-4"
            style="letter-spacing: normal"
            @click="trackGAevent('clickOnOpenShop')"
          >
            Compare Stations →
          </VBtn>
        </VCol>

        <VCol class="ma-0 pa-0 pl-1 d-flex align-center justify-center" cols="5">
          <img
            :src="promoStationImg"
            alt="WeatherXM Weather Station"
            class="shop-card__img"
          />
        </VCol>
      </VRow>

      <div class="shop-card__footer px-4 pb-3 pt-1">
        <a
          :href="APPS_URL"
          target="_blank"
          rel="noopener"
          class="shop-card__link d-flex align-center justify-space-between py-2 text-decoration-none"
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
          class="shop-card__link d-flex align-center justify-space-between py-2 text-decoration-none"
        >
          <span class="text-caption font-weight-medium text-text">
            View fleet breakdown by station model
          </span>
          <VIcon size="16" color="primary" class="flex-shrink-0 ml-2">
            mdi-chevron-right
          </VIcon>
        </NuxtLink>
      </div>
    </VCardText>
  </VCard>
</template>

<style scoped>
  .shop-card__img {
    width: 100%;
    max-width: 155px;
    height: auto;
    object-fit: contain;
    filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.28));
  }

  .shop-card__link {
    border-top: 1px solid rgba(148, 163, 184, 0.18);
    opacity: 0.92;
    transition: opacity 0.15s ease;
  }

  .shop-card__link:hover {
    opacity: 1;
  }
</style>
