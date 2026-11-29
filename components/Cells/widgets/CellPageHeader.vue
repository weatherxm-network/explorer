<script setup lang="ts">
  import { useClipboard, useShare } from '@vueuse/core'
  import { useDisplay, useTheme } from 'vuetify'
  import TooltipComponent from '~/components/common/TooltipComponent.vue'
  import { useMobileStore } from '~/stores/mobileStore'

  import qodGrey from '~/assets/metrics/qod-grey.svg'
  import qodGreen from '~/assets/metrics/qod-green.svg'
  import qodOrange from '~/assets/metrics/qod-orange.svg'
  import qodRed from '~/assets/metrics/qod-red.svg'

  interface Props {
    activeStations: number
    totalStations: number
    loading: boolean
    cellAddress?: string
    cellDataQuality: number
    isBountyCell?: boolean
    bountyCellMaxStations?: number
    cellCapacity?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    activeStations: 1,
    totalStations: 0,
    loading: true,
    cellAddress: '-',
    cellDataQuality: 0,
    isBountyCell: false,
    bountyCellMaxStations: 10,
    cellCapacity: 10,
  })
  const { trackGAevent } = useGAevents()
  const mobileStore = useMobileStore()
  const display = ref(useDisplay())
  const qodTooltipTitle = ref('Cell Data Quality')
  const qodTooltipMessage = ref(
    'Displays the average Quality of Data  score for all non-zero score stations within this cell.',
  )
  const showTooltip = ref(false)
  const tooltipText = ref('Cell shareable link copied to clipboard')
  let timer: any = null
  const theme = useTheme()
  const { share, isSupported } = useShare()
  const { copy } = useClipboard({ legacy: true })
  const constructedDeviceUrl = ref(location.origin + location.pathname)
  const infoTooltipTitle = ref('Cell Capacity')
  const infoTooltipText = computed(() => {
    const capacity = props.isBountyCell
      ? props.bountyCellMaxStations
      : props.cellCapacity
    const safeCapacity = capacity && capacity > 0 ? capacity : 10
    const capacityNote = `<i>* The current capacity for this cell is ${safeCapacity} rewardable station${
      safeCapacity === 1 ? '' : 's'
    }.</i>`
    const baseText =
      'Cell capacity is a parameter that is used to define the maximum number of stations that are eligible for rewards in a specific cell. Every cell has a predefined capacity that depends on its geospatial characteristics*.<br><br> Every station is ranked in its cell daily, based on its reward score and its seniority. As long as the station\'s ranking is above the capacity threshold, it will be rewarded, whereas getting below it will lead to zero rewards. For example, in a cell with a max capacity of 5 stations, if a station is ranked 3rd it will get rewarded, but if it is ranked 7th, it won\'t receive any rewards.'

    if (!display.value.smAndDown) {
      return `<p>${baseText}<br><br>${capacityNote}</p>`
    }

    return `<p>${baseText}<br><br>Read more about how our Cell Capacity algorithm works.<br><br>${capacityNote}</p>`
  })

  const closeCellsPage = () => {
    if (!display.value.smAndDown) {
      navigateTo('/stats')
    }
    mobileStore.setPageState(false)
  }
  const shareStation = () => {
    if (isSupported.value) {
      share({
        title: 'WeatherXM',
        text: 'Check out this WeatherXM cell',
        url: constructedDeviceUrl.value,
      })
    } else {
      copy(constructedDeviceUrl.value)
        .then(() => {
          tooltipText.value = 'Cell shareable link copied to clipboard'
          showTooltip.value = true
          clearTimeout(timer)
          timer = setTimeout(() => (showTooltip.value = false), 2000)
        })
        .catch(() => {
          tooltipText.value = 'Your browser does not support Clipboard'
          showTooltip.value = true
          clearTimeout(timer)
          timer = setTimeout(() => (showTooltip.value = false), 2000)
        })
    }
  }

  const overlayColor = computed(() => {
    return {
      '--background-color': theme.themes.value.dark.colors.background,
    }
  })

  const isDarkTheme = computed(() => {
    return theme.global.name.value === 'dark'
  })

  onBeforeUnmount(() => {
    clearTimeout(timer)
  })
</script>

<template>
  <VCard
    color="top"
    elevation="0"
    rounded="b-xl"
    style="margin-bottom: 2px"
    class="pa-4 pt-2"
  >
    <VCardTitle class="pa-0 pb-2">
      <div class="d-flex justify-start align-center">
        <div class="text-h6 text-text pa-2 ps-0" align="center">
          <VIcon
            color="primary"
            size="22"
            style="cursor: pointer"
            aria-label="Back"
            @click="closeCellsPage"
          >
            mdi-arrow-left
          </VIcon>
        </div>

        <div class="mr-auto ml-2">
          <v-skeleton-loader
            v-if="props.loading"
            type="text"
            height="32"
          ></v-skeleton-loader>
          <div v-else class="text-h6 font-weight-bold text-text">
            {{ props.cellAddress }}
          </div>
        </div>
        <div>
          <div v-if="!isSupported">
            <span style="cursor: pointer" @click="shareStation">
              <VIcon color="primary" size="20" aria-label="Copy cell link">
                mdi-content-copy
              </VIcon>
              <v-tooltip
                v-model="showTooltip"
                :style="overlayColor"
                :open-on-click="false"
                :open-on-hover="false"
                location="start"
                activator="parent"
                :text="tooltipText"
              >
                <div
                  class="pt-1 pb-1 px-1 text-caption"
                  :class="isDarkTheme ? 'text-text' : 'text-top'"
                >
                  {{ tooltipText }}
                </div>
              </v-tooltip>
            </span>
          </div>
          <div v-if="isSupported">
            <VIcon
              color="primary"
              size="20"
              style="cursor: pointer"
              aria-label="Share cell"
              @click="shareStation"
            >
              mdi-share-variant
            </VIcon>
          </div>
        </div>
      </div>
    </VCardTitle>

    <VCardText class="pa-0 pl-7">
      <div class="d-flex flex-wrap ga-1">
        <div v-if="props.loading" style="min-width: 100px">
          <v-skeleton-loader type="chip"></v-skeleton-loader>
        </div>
        <VSheet
          v-if="!props.loading && props.isBountyCell"
          class="pl-3 pr-1 py-1 text-subtitle-2 flex-grow-0 d-inline-flex align-center rounded-lg"
          :class="isDarkTheme ? 'DarkBountyCellCard' : 'LightBountyCellCard'"
        >
          <VIcon size="14" class="text-text me-2">mdi-star</VIcon>
          <span class="text-text text-subtitle-2 me-2">Cell Bounty</span>
        </VSheet>
        <VSheet
          v-if="!props.loading && !!props.activeStations"
          class="px-3 py-1 text-subtitle-2 flex-grow-0 me-1"
          style="border-radius: 10px"
          color="successTint"
        >
          {{ props.activeStations }} active
          {{ props.activeStations > 1 ? 'stations' : 'station' }}</VSheet
        >
        <VSheet
          v-if="!props.loading && !props.activeStations"
          class="px-3 py-1 text-subtitle-2 flex-grow-0 me-1"
          style="border-radius: 10px"
          color="layer1"
        >
          0 live stations
        </VSheet>

        <div v-if="props.loading" style="min-width: 100px">
          <v-skeleton-loader type="chip"></v-skeleton-loader>
        </div>
        <div v-else style="min-width: 100px">
          <VSheet
            class="pl-3 pr-1 py-1 text-subtitle-2 flex-grow-0 d-flex"
            style="border-radius: 10px"
            color="blueTint"
          >
            <span class="me-2"
              >{{ props.totalStations }}/{{
                props.isBountyCell ? props.bountyCellMaxStations : props.cellCapacity
              }}
              stations present</span
            >
            <div
              @mouseenter="
                trackGAevent('cell_capacity_info', {
                  ITEM_ID: 'info_cell_capacity',
                })
              "
              @click="
                trackGAevent('cell_capacity_info', {
                  ITEM_ID: 'info_cell_capacity',
                })
              "
            >
              <TooltipComponent
                :message="infoTooltipText"
                :tooltip-title="infoTooltipTitle"
              />
            </div>
          </VSheet>
        </div>
        <div v-if="props.loading" style="min-width: 100px">
          <v-skeleton-loader type="chip"></v-skeleton-loader>
        </div>
        <div v-else style="min-width: 100px">
          <VSheet
            v-if="!props.isBountyCell"
            class="pl-3 pr-1 py-1 text-subtitle-2 flex-grow-0 d-flex ga-1 justify-space-between align-center"
            style="border-radius: 10px"
            color="blueTint"
          >
            <img v-if="!props.cellDataQuality" :src="qodGrey" />
            <img
              v-if="props.cellDataQuality && props.cellDataQuality < 20"
              :src="qodRed"
            />
            <img
              v-if="props.cellDataQuality >= 20 && props.cellDataQuality < 80"
              :src="qodOrange"
            />
            <img v-if="props.cellDataQuality >= 80" :src="qodGreen" />
            <span>Cell Data Quality </span>
            <span>{{ props.cellDataQuality }}%</span>
            <TooltipComponent
              :message="qodTooltipMessage"
              :tooltip-title="qodTooltipTitle"
            />
          </VSheet>
        </div>
      </div>
    </VCardText>
  </VCard>
</template>

<style>
  .DarkBountyCellCard {
    background: linear-gradient(35deg, #3b2d78 0%, #d41da7 100%) !important;
    border-radius: 12px;
    margin-bottom: 16px;
  }

  .LightBountyCellCard {
    background: linear-gradient(35deg, #dcd6f7 0%, #fad6ef 100%) !important;
  }
  .v-tooltip > .v-overlay__content {
    background-color: var(--background-color);
  }
  .v-skeleton-loader__text {
    margin: 0px !important;
    height: 1.5rem;
  }
  .v-skeleton-loader__chip {
    margin: 0px !important;
    border-radius: 10px;
    margin-right: 8px !important;
    height: 30px;
  }
</style>
