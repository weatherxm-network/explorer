<script setup lang="ts">
  import { computed } from 'vue'
  import { useDisplay, useTheme } from 'vuetify'
  import { useMapboxStore } from '~/stores/mapboxStore'
  import lightLogo from '~/assets/logo.svg'
  import darkLogo from '~/assets/Dark_Logo.svg'

  const route = useRoute()
  const display = ref(useDisplay())
  const theme = useTheme()
  const mapboxStore = useMapboxStore()
  const leadText =
    'Global hyperlocal weather intelligence powered by verified stations.'
  const subText =
    'Thousands of quality-checked stations feeding station-tuned forecasts and weather data for businesses worldwide.'

  const isInNestedStats = computed(() => {
    const statSubRoutes = ['/stats/stations-growth', '/stats/token-metrics']
    return statSubRoutes.indexOf(route.path) > -1
  })

  const mapsInitialPosition = (clickEvent: any) => {
    mapboxStore.emitInitMapPositionEvent(clickEvent)
  }
</script>

<template>
  <div v-if="!display.smAndDown">
    <!--------------- Logo -------------->
    <div v-if="theme.global.name.value === 'dark'" class="pt-7 pb-2 px-4">
      <img
        style="cursor: pointer"
        class=""
        alt="logo"
        :src="darkLogo"
        @click="mapsInitialPosition"
      />
    </div>
    <div v-if="theme.global.name.value === 'light'" class="pt-7 pb-2 px-4">
      <img
        style="cursor: pointer"
        class=""
        alt="logo"
        :src="lightLogo"
        @click="mapsInitialPosition"
      />
    </div>

    <!--------------- Welcome -------------->
    <div v-if="!isInNestedStats" class="mb-5 px-4">
      <div class="text-h6 font-weight-bold text-text" style="line-height: 1.3">
        {{ leadText }}
      </div>
      <div class="text-body-2 text-darkGrey mt-2">
        {{ subText }}
      </div>
    </div>
  </div>
</template>
