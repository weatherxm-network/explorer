<script setup lang="ts">
  import type { Device } from '~/components/common/types/common'
  import { factCellUrl, factHomeUrl, proUrl } from '~/utils/commercial'
  import { fetchFactAccuracy } from '~/utils/factAccuracy'
  import type { FactAccuracy, FactVariable } from '~/utils/factAccuracy'

  interface Props {
    device?: Device
    // Hidden on stations whose data we would not sell
    showPro?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    device: undefined,
    showPro: true,
  })

  const UTM_MEDIUM = 'forecast_tab'

  const VARIABLES: { id: FactVariable; label: string; basisLabel: string }[] = [
    { id: 'temperature', label: 'Temp', basisLabel: 'Day-ahead temperature' },
    { id: 'wind_speed', label: 'Wind', basisLabel: 'Day-ahead wind speed' },
    {
      id: 'precipitation',
      label: 'Rain',
      basisLabel: 'Day-ahead precipitation',
    },
  ]

  const selectedVariable = ref<FactVariable>('temperature')

  // 'unavailable' covers both a failed request and a location FACT has no
  // benchmark for: either way the tab still sells FACT and Pro.
  const state = ref<'loading' | 'ready' | 'unavailable'>('loading')
  const accuracy = ref<FactAccuracy | null>(null)

  const cell = computed(() => {
    const lat = props.device?.cellCenter?.lat
    const lon = props.device?.cellCenter?.lon
    const cellIndex = props.device?.cellIndex
    if (typeof lat !== 'number' || typeof lon !== 'number' || !cellIndex) {
      return null
    }
    return { lat, lon, cellIndex }
  })

  const load = async () => {
    const target = cell.value
    const variable = selectedVariable.value
    accuracy.value = null
    if (!target) {
      state.value = 'unavailable'
      return
    }
    state.value = 'loading'
    let result: FactAccuracy | null = null
    try {
      result = await fetchFactAccuracy(
        target.lat,
        target.lon,
        target.cellIndex,
        variable,
      )
    } catch {
      result = null
    }
    // The station or variable changed while this request was in flight
    if (
      cell.value?.cellIndex !== target.cellIndex ||
      selectedVariable.value !== variable
    ) {
      return
    }
    accuracy.value = result
    state.value = result ? 'ready' : 'unavailable'
  }

  watch([() => cell.value?.cellIndex, selectedVariable], load)
  onMounted(load)

  const factUrl = computed(() =>
    cell.value
      ? factCellUrl(
          cell.value.lat,
          cell.value.lon,
          cell.value.cellIndex,
          UTM_MEDIUM,
          selectedVariable.value,
        )
      : factHomeUrl(UTM_MEDIUM),
  )
  const proHref = proUrl(UTM_MEDIUM)

  const distanceLabel = computed(() => {
    const km = accuracy.value?.distanceKm
    return typeof km === 'number' ? `${km.toFixed(1)} km away` : null
  })

  const pill = computed(() => {
    const data = accuracy.value
    if (!data) return null
    if (data.modelsCompeting) return `${data.modelsCompeting} models ranked`
    if (data.verifiedCells) return `${data.verifiedCells} verified cells`
    return null
  })

  const headline = computed(() => {
    const data = accuracy.value
    if (!data) return '2025 Forecast Accuracy Benchmark (FACT)'
    if (data.scope === 'nearest') {
      return distanceLabel.value
        ? `Nearest 2025 Benchmark (${distanceLabel.value})`
        : 'Nearest 2025 Benchmark'
    }
    if (data.scope === 'country') {
      return `${data.country} 2025 Forecast Benchmark`
    }
    return '2025 Forecast Accuracy in This Cell'
  })

  const description = computed(() => {
    const data = accuracy.value
    if (!data) {
      return 'See which of the world’s leading forecast models was most accurate at any location in 2025, scored against 2025 WeatherXM station observations.'
    }
    const models = data.modelsCompeting
      ? `${data.modelsCompeting} leading forecast models`
      : 'Leading forecast models'
    if (data.scope === 'nearest') {
      return `${models}, scored against 2025 WeatherXM station observations in the nearest verified cell.`
    }
    if (data.scope === 'country') {
      return `The forecast models that win most often against 2025 WeatherXM station observations across ${data.country}.`
    }
    return `${models}, scored against 2025 WeatherXM station observations here.`
  })

  const heroCaption = computed(() => {
    const data = accuracy.value
    if (data?.scope === 'nearest') return 'Most accurate model nearby'
    if (data?.scope === 'country')
      return `Most accurate model in ${data.country}`
    return 'Most accurate model here'
  })

  const currentVarMeta = computed(
    () =>
      VARIABLES.find((item) => item.id === selectedVariable.value) ||
      VARIABLES[0],
  )

  const basis = computed(() => {
    const data = accuracy.value
    if (!data) return ''
    const parts: string[] = []
    if (data.scope === 'country') {
      if (data.verifiedCells) parts.push(`${data.verifiedCells} verified cells`)
    } else if (data.stationCount) {
      parts.push(
        `${data.stationCount} ${data.stationCount === 1 ? 'station' : 'stations'}`,
      )
    }
    parts.push('Feb–Dec 2025', currentVarMeta.value.basisLabel)
    return parts.join(' · ')
  })
</script>

<template>
  <div class="ma-4 d-flex flex-column ga-4">
    <VSheet color="layer1" rounded="xl" class="fact-card pa-4">
      <div class="d-flex justify-space-between align-center ga-2 flex-wrap">
        <span class="fact-kicker text-primary">Powered by WeatherXM FACT</span>
        <div class="d-flex align-center ga-1">
          <span
            v-if="accuracy?.lowConfidence"
            class="fact-pill fact-pill--warn"
          >
            Limited data
          </span>
          <span v-if="pill" class="fact-pill text-darkGrey">{{ pill }}</span>
        </div>
      </div>

      <div
        class="fact-var-switch mt-3"
        role="tablist"
        aria-label="Forecast variable"
      >
        <button
          v-for="item in VARIABLES"
          :key="item.id"
          type="button"
          role="tab"
          :aria-selected="selectedVariable === item.id"
          :class="[
            'fact-var-btn',
            { 'fact-var-btn--active': selectedVariable === item.id },
          ]"
          @click="selectedVariable = item.id"
        >
          {{ item.label }}
        </button>
      </div>

      <template v-if="state === 'loading'">
        <div
          class="fact-skeleton"
          aria-busy="true"
          aria-label="Loading 2025 forecast accuracy"
        >
          <div class="fact-bone" style="width: 72%; height: 20px" />
          <div class="fact-bone mt-2" style="width: 92%; height: 12px" />
          <div class="fact-bone mt-4" style="height: 72px" />
          <div class="fact-bone mt-4" style="height: 52px" />
          <div class="fact-bone mt-2" style="height: 52px" />
          <div class="fact-bone mt-2" style="height: 52px" />
          <div class="fact-bone mt-4" style="width: 64%; height: 12px" />
        </div>
      </template>

      <template v-else>
        <h3 class="fact-title mt-2">{{ headline }}</h3>
        <p class="text-caption text-darkGrey mt-1 mb-0">{{ description }}</p>

        <template v-if="accuracy">
          <div class="fact-hero mt-4">
            <div class="fact-hero-name">
              <div class="text-caption text-darkGrey mb-1">
                {{ heroCaption }}
              </div>
              <div class="text-body-2 font-weight-bold">
                {{ accuracy.championName }}
              </div>
            </div>
            <div class="text-right flex-shrink-0">
              <div class="fact-hero-value">
                {{ accuracy.heroValue
                }}<small class="text-darkGrey">{{ accuracy.heroUnit }}</small>
              </div>
              <div class="text-caption text-darkGrey mt-1">
                {{ accuracy.heroLabel }}
              </div>
            </div>
          </div>

          <div class="d-flex flex-column ga-2 mt-4">
            <div
              v-for="row in accuracy.rows"
              :key="row.id"
              :class="[
                'fact-row',
                {
                  'fact-row--win': row.rank === 1,
                  'fact-row--wxm': row.isWeatherXM && row.rank !== 1,
                },
              ]"
            >
              <div class="fact-rank">{{ row.rank }}</div>
              <div class="fact-row-name">
                <b class="text-body-2 font-weight-bold" :title="row.name">
                  {{ row.name }}
                </b>
                <span class="text-caption text-darkGrey">
                  {{ row.subtitle }}
                </span>
              </div>
              <div class="fact-bar">
                <i :style="{ width: `${row.barPercent}%` }" />
              </div>
              <div class="fact-value">
                <b>{{ row.value }}</b>
                <span class="text-darkGrey">{{ row.valueLabel }}</span>
              </div>
            </div>
          </div>

          <div class="fact-basis text-caption text-darkGrey mt-3 pt-3">
            <VIcon size="14">mdi-clock-outline</VIcon>
            {{ basis }}
          </div>
        </template>
      </template>
    </VSheet>

    <VBtn
      :href="factUrl"
      target="_blank"
      rel="noopener"
      color="primary"
      variant="flat"
      size="large"
      rounded="lg"
      block
      class="fact-btn text-none font-weight-bold"
    >
      Explore full 2025 benchmark on FACT
      <VIcon end size="16">mdi-arrow-top-right</VIcon>
    </VBtn>

    <VSheet v-if="showPro" color="layer1" rounded="xl" class="fact-card pa-4">
      <div class="d-flex align-start ga-3">
        <div class="fact-pro-icon text-primary">Pro</div>
        <div>
          <div class="text-body-2 font-weight-bold">
            Get a forecast tuned to this exact spot
          </div>
          <div class="text-caption text-darkGrey mt-1">
            WeatherXM Pro tunes forecasts to the stations in this cell, with API
            access for agriculture, energy and insurance teams.
          </div>
        </div>
      </div>
      <VBtn
        :href="proHref"
        target="_blank"
        rel="noopener"
        variant="outlined"
        color="primary"
        rounded="lg"
        block
        class="fact-btn text-none font-weight-bold mt-4"
      >
        Get station-tuned forecasts on WeatherXM Pro
        <VIcon end size="16">mdi-arrow-top-right</VIcon>
      </VBtn>
    </VSheet>
  </div>
</template>

<style scoped>
  .fact-card {
    --fact-green: #16a34a;
    --fact-line: rgba(var(--v-theme-on-surface), 0.12);
    border: 1px solid var(--fact-line);
  }

  .v-theme--dark .fact-card {
    --fact-green: #22c55e;
  }

  .fact-kicker {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }

  .fact-pill {
    flex: none;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 9px;
    border-radius: 999px;
    border: 1px solid var(--fact-line);
    background: rgb(var(--v-theme-layer2));
  }

  .fact-pill--warn {
    color: #f59e0b;
    border-color: rgba(245, 158, 11, 0.45);
    background: rgba(245, 158, 11, 0.12);
  }

  .fact-var-switch {
    display: inline-flex;
    gap: 4px;
    padding: 3px;
    border-radius: 10px;
    border: 1px solid var(--fact-line);
    background: rgb(var(--v-theme-layer2));
  }

  .fact-var-btn {
    border: 0;
    background: transparent;
    color: rgb(var(--v-theme-darkGrey));
    font-size: 12px;
    font-weight: 700;
    padding: 5px 12px;
    border-radius: 7px;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .fact-var-btn--active {
    background: rgb(var(--v-theme-primary));
    color: rgb(var(--v-theme-on-primary));
  }

  .fact-title {
    font-size: 17px;
    font-weight: 700;
    line-height: 1.3;
  }

  .fact-hero,
  .fact-row {
    display: flex;
    gap: 12px;
    border-radius: 12px;
    border: 1px solid var(--fact-line);
    background-color: rgb(var(--v-theme-layer2));
  }

  .fact-hero {
    align-items: flex-end;
    justify-content: space-between;
    padding: 14px;
  }

  .fact-hero-name {
    min-width: 0;
  }

  .fact-hero-value {
    font-size: 30px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.02em;
    color: var(--fact-green);
  }

  .fact-hero-value small {
    font-size: 15px;
    font-weight: 600;
    margin-left: 4px;
  }

  .fact-row {
    align-items: center;
    padding: 11px 12px;
  }

  .fact-row--win {
    border-color: rgba(34, 197, 94, 0.45);
    background-image: linear-gradient(
      90deg,
      rgba(34, 197, 94, 0.1),
      rgba(34, 197, 94, 0) 70%
    );
  }

  .fact-row--wxm {
    border-color: rgba(var(--v-theme-primary), 0.45);
    background-image: linear-gradient(
      90deg,
      rgba(var(--v-theme-primary), 0.1),
      rgba(var(--v-theme-primary), 0) 70%
    );
  }

  .fact-rank {
    flex: none;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 800;
    background: rgba(var(--v-theme-on-surface), 0.1);
  }

  .fact-row--win .fact-rank {
    background: var(--fact-green);
    color: #0b1a10;
  }

  .fact-row--wxm .fact-rank {
    background: rgb(var(--v-theme-primary));
    color: rgb(var(--v-theme-on-primary));
  }

  .fact-row-name {
    flex: 1;
    min-width: 0;
  }

  .fact-row-name b,
  .fact-row-name span {
    display: block;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }

  .fact-bar {
    flex: none;
    width: 56px;
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
    background: rgba(var(--v-theme-on-surface), 0.1);
  }

  .fact-bar i {
    display: block;
    height: 100%;
    border-radius: 3px;
    background: rgba(var(--v-theme-on-surface), 0.4);
  }

  .fact-row--win .fact-bar i {
    background: var(--fact-green);
  }

  .fact-row--wxm .fact-bar i {
    background: rgb(var(--v-theme-primary));
  }

  .fact-value {
    flex: none;
    min-width: 66px;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .fact-value b {
    display: block;
    font-size: 15px;
    font-weight: 700;
  }

  .fact-value span {
    display: block;
    font-size: 10.5px;
    letter-spacing: 0.04em;
  }

  .fact-basis {
    display: flex;
    align-items: center;
    gap: 8px;
    border-top: 1px solid var(--fact-line);
  }

  .fact-pro-icon {
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 800;
    background: rgba(var(--v-theme-primary), 0.15);
  }

  /* Long labels wrap instead of overflowing the narrow station panel */
  .fact-btn {
    height: auto !important;
    min-height: 44px;
    padding-top: 10px;
    padding-bottom: 10px;
    letter-spacing: normal;
  }

  .fact-btn :deep(.v-btn__content) {
    white-space: normal;
    text-align: center;
  }

  .fact-bone {
    border-radius: 10px;
    background: rgba(var(--v-theme-on-surface), 0.1);
    animation: fact-pulse 1.4s ease-in-out infinite;
  }

  .fact-skeleton {
    margin-top: 10px;
  }

  @keyframes fact-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.45;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fact-bone {
      animation: none;
    }
  }

  @media (max-width: 380px) {
    .fact-bar {
      display: none;
    }
  }
</style>
