<script setup lang="ts">
  import { computed } from 'vue'
  import { spvScoreColor, spvScoreToPercent } from '~/utils/spv'

  interface Props {
    score?: number | null
  }

  const props = defineProps<Props>()

  const isOpen = ref(false)

  const scorePercent = computed(() => spvScoreToPercent(props.score))
  const scoreColor = computed(() => spvScoreColor(scorePercent.value))

  const criteria = [
    {
      icon: 'mdi-thermometer',
      title: 'Temperature & Humidity',
      text: 'Sensor is ventilated and away from heat sources such as walls, roofs and pavement.',
    },
    {
      icon: 'mdi-weather-windy',
      title: 'Wind',
      text: 'Anemometer has open exposure, clear of nearby obstacles in every direction.',
    },
    {
      icon: 'mdi-weather-pouring',
      title: 'Precipitation',
      text: 'Rain gauge has an unobstructed view of the sky, with nothing sheltering it.',
    },
    {
      icon: 'mdi-white-balance-sunny',
      title: 'Solar Irradiance',
      text: 'Light sensor is free from shading throughout the day.',
    },
    {
      icon: 'mdi-arrow-expand-vertical',
      title: 'Mast Height & Pole Level',
      text: 'Station is mounted high enough above its surroundings on a straight, level pole.',
    },
  ]
</script>

<template>
  <div class="d-flex align-center">
    <VMenu
      v-model="isOpen"
      :close-on-content-click="false"
      location="bottom end"
      max-width="340"
    >
      <template #activator="{ props: activatorProps }">
        <VChip
          v-bind="activatorProps"
          size="small"
          variant="tonal"
          class="spv-verification__chip font-weight-bold"
          :aria-label="
            scorePercent !== null
              ? `Station deployment score ${scorePercent}% — click for criteria`
              : 'Station deployment score criteria'
          "
        >
          <VIcon v-if="scorePercent !== null" start size="10" :color="scoreColor">
            mdi-circle
          </VIcon>
          <span>
            {{
              scorePercent !== null
                ? `Deployment Score ${scorePercent}%`
                : 'Deployment Verification'
            }}
          </span>
          <VIcon end size="15" color="primary">mdi-information-outline</VIcon>
        </VChip>
      </template>

      <VCard color="top" rounded="xl" elevation="8">
        <VCardText class="pa-4">
          <div class="d-flex align-center ga-2 mb-1">
            <VIcon size="20" color="primary">mdi-shield-check</VIcon>
            <div class="text-body-1 text-text font-weight-bold">
              Station Deployment Score
            </div>
          </div>
          <p class="text-caption text-darkGrey mb-3">
            WeatherXM evaluates station deployment quality from installation
            photos, checking sensor exposure and mast setup.
          </p>

          <div
            v-for="item in criteria"
            :key="item.title"
            class="d-flex align-start ga-3 mb-2"
          >
            <VIcon size="18" color="primary" class="mt-1">
              {{ item.icon }}
            </VIcon>
            <div>
              <div class="text-caption text-text font-weight-bold">
                {{ item.title }}
              </div>
              <div class="text-caption text-darkGrey">{{ item.text }}</div>
            </div>
          </div>

          <div class="d-flex justify-end mt-2">
            <VBtn
              variant="text"
              size="small"
              color="primary"
              class="text-none"
              @click="isOpen = false"
            >
              Got it
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VMenu>
  </div>
</template>

<style scoped>
  .spv-verification__trigger {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: none;
    border: none;
    padding: 4px 2px;
    cursor: pointer;
    border-radius: 6px;
  }

  .spv-verification__trigger:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
</style>
