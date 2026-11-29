<script setup lang="ts">
  import { useClipboard, useShare } from '@vueuse/core'
  import { computed, toRef } from 'vue'
  import { useTheme } from 'vuetify'
  import DeviceCardIcon from '../../common/DeviceCardIcon.vue'
  import type { Bundle } from '~/components/common/types/common'
  import {
    GATEWAY_ONLY_LABEL,
    GATEWAY_ONLY_TOOLTIP,
    type ConnectionState,
  } from '~/utils/commercial'

  interface Props {
    deviceName?: string
    deviceAddress?: string
    timestamp?: string
    bundle: Bundle
    isActive?: boolean
    // Defaults to online/offline derived from `isActive`
    connectionState?: ConnectionState
    // Formatted date of the last report, e.g. "May 18, 2024"
    offlineSince?: string | null
    locationVerified?: boolean
    backTo?: string
    windowValue?: number
    loading?: boolean
    loadingRewardsTab?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    deviceName: '-',
    deviceAddress: '-',
    timestamp: '-',
    bundle: () =>
      ({
        name: 'm5',
        title: 'M5',
        connectivity: 'wifi',
        ws_model: 'WS1000',
        gw_model: 'WG1000',
      }) as Bundle,
    isActive: true,
    connectionState: undefined,
    offlineSince: null,
    locationVerified: false,
    backTo: 'stats',
    windowValue: 0,
    loading: true,
    loadingRewardsTab: false,
  })

  const emits = defineEmits(['openWindow', 'backToCell'])
  const loading = toRef(props, 'loading')
  const { share, isSupported } = useShare()
  const { copy } = useClipboard({ legacy: true })
  const constructedDeviceUrl = ref(location.origin + location.pathname)
  const theme = useTheme()
  const showTooltip = ref(false)
  const tooltipText = ref('Station shareable link copied to clipboard')
  let timer: any = null
  const tabValue = computed(() => {
    return props.windowValue
  })

  const openWindow = (value: number) => {
    emits('openWindow', value)
  }

  const backToCell = () => {
    emits('backToCell')
  }

  const shareStation = () => {
    if (isSupported.value) {
      share({
        title: 'WeatherXM',
        text: 'Check out this WeatherXM station',
        url: constructedDeviceUrl.value,
      })
    } else {
      copy(constructedDeviceUrl.value)
        .then(() => {
          tooltipText.value = 'Station shareable link copied to clipboard'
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

  onBeforeUnmount(() => {
    clearTimeout(timer)
  })

  const overlayColor = computed(() => {
    return {
      '--background-color': theme.themes.value.dark.colors.background,
    }
  })
  const getTheme = computed(() => {
    return theme.global.name.value === 'dark'
  })

  const connectionState = computed<ConnectionState>(
    () => props.connectionState ?? (props.isActive ? 'online' : 'offline'),
  )

  const offlineLabel = computed(() =>
    props.offlineSince ? `Offline since ${props.offlineSince}` : 'Offline',
  )
</script>

<template>
  <VCard class="ma-0 pa-0 rounded-b-xl mb-2" elevation="2" color="top">
    <VCardTitle class="ma-0 pt-4 pb-0 px-4">
      <div class="d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <VIcon
            color="primary"
            size="22"
            style="cursor: pointer"
            aria-label="Back"
            @click="backToCell"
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
            {{ deviceName }}
          </div>
        </div>
        <div>
          <div v-if="!isSupported">
            <span style="cursor: pointer" @click="shareStation">
              <VIcon color="primary" size="20" aria-label="Copy station link">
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
                  :class="getTheme ? 'text-text' : 'text-top'"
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
              aria-label="Share station"
              @click="shareStation"
            >
              mdi-share-variant
            </VIcon>
          </div>
        </div>
      </div>

      <VCardTitle class="px-0 pt-2 pb-0">
        <!---------------------------- Address ------------------------------->

        <VRow class="pa-0 ma-0 pt-2 ga-2" no-gutters>
          <div
            v-if="loading"
            style="min-width: 100px"
            class="flex-shrink-1"
            :class="!loading ? 'flex-grow-0' : 'flex-grow-1'"
          >
            <v-skeleton-loader
              v-if="loading"
              type="chip,chip"
            ></v-skeleton-loader>
          </div>
          <VCol v-if="!loading" cols="auto" class="flex-grow-0 flex-shrink-1">
            <!-- Live station -->
            <VSheet
              v-if="connectionState === 'online'"
              class="d-flex align-center pa-2 text-caption ga-2"
              color="successTint"
              style="border-radius: 10px"
            >
              <div
                class="bg-success"
                style="min-width: 12px; min-height: 12px; border-radius: 50%"
              ></div>
              <div class="text-no-wrap">
                {{ timestamp }}
              </div>
            </VSheet>

            <!-- Gateway connected, outdoor sensor silent -->
            <VTooltip
              v-else-if="connectionState === 'gateway_only'"
              location="bottom"
              max-width="290"
              open-on-hover
              open-on-click
              content-class="pa-0 bg-transparent"
            >
              <template #activator="{ props: activatorProps }">
                <VSheet
                  v-bind="activatorProps"
                  class="d-flex align-center pa-2 text-caption ga-2"
                  color="warningTint"
                  style="border-radius: 10px; cursor: help"
                >
                  <VIcon size="14" color="warning">mdi-router-wireless</VIcon>
                  <div>{{ GATEWAY_ONLY_LABEL }}</div>
                  <VIcon size="14" color="darkGrey">
                    mdi-information-outline
                  </VIcon>
                </VSheet>
              </template>
              <VSheet
                color="top"
                elevation="10"
                rounded="lg"
                class="pa-3 text-text text-caption"
              >
                {{ GATEWAY_ONLY_TOOLTIP }}
              </VSheet>
            </VTooltip>

            <!-- Offline station -->
            <VSheet
              v-else
              class="d-flex align-center pa-2 text-caption ga-2"
              color="layer1"
              style="border-radius: 10px"
            >
              <div
                class="bg-mediumGrey"
                style="min-width: 12px; min-height: 12px; border-radius: 50%"
              ></div>
              <div class="text-no-wrap">
                {{ offlineLabel }}
              </div>
            </VSheet>
          </VCol>

          <VCol
            v-if="!loading && props.locationVerified"
            cols="auto"
            class="flex-grow-0 flex-shrink-1"
          >
            <VSheet
              class="d-flex align-center pa-2 text-caption ga-1"
              color="successTint"
              style="border-radius: 10px"
            >
              <VIcon size="14" color="success">
                mdi-map-marker-check-outline
              </VIcon>
              <div class="text-no-wrap">Location Verified</div>
            </VSheet>
          </VCol>

          <VCol v-if="!loading" cols="auto" class="flex-grow-0 flex-shrink-1">
            <VSheet
              class="d-flex ga-1 align-center pa-2 text-caption"
              color="blueTint"
              style="border-radius: 10px"
            >
              <DeviceCardIcon
                :is-active="props.isActive"
                :bundle="props.bundle"
              />

              {{
                props.bundle.title.charAt(0).toUpperCase() +
                props.bundle.title.substring(1).toLowerCase()
              }}
            </VSheet>
          </VCol>
        </VRow>
      </VCardTitle>
      <v-tabs
        v-model="tabValue"
        class="mt-2"
        grow
        center-active
        color="primary"
        bg-color="top"
        align-tabs="center"
        density="comfortable"
        slider-color="primary"
      >
        <v-tab :value="1" size="small" class="text-none" @click="openWindow(1)"
          >Observations</v-tab
        >
        <v-tab :value="2" size="small" class="text-none" @click="openWindow(2)"
          >Forecast</v-tab
        >
        <v-tab :value="3" size="small" class="text-none" @click="openWindow(3)"
          >Rewards</v-tab
        >
      </v-tabs>
      <VProgressLinear
        v-if="props.loadingRewardsTab"
        indeterminate
        color="primary"
        height="2"
      ></VProgressLinear>
    </VCardTitle>
  </VCard>
</template>

<style>
  .v-tooltip > .v-overlay__content {
    background-color: var(--background-color);
  }
  .v-skeleton-loader__text {
    margin: 0px !important;
    height: 1.108rem;
  }
  .v-skeleton-loader__chip {
    margin: 0px !important;
    border-radius: 10px;
    margin-right: 8px !important;
    height: 36px;
  }
</style>
