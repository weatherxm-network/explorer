<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import SpvVerification from './SpvVerification.vue'
  import type { Device } from '~/components/common/types/common'
  import { spvScoreColor, spvScoreToPercent } from '~/utils/spv'
  import { proUrl } from '~/utils/commercial'

  interface Props {
    device?: Device
    // Hidden on stations whose data we would not sell
    showProCta?: boolean
  }

  interface GalleryPhoto {
    url: string
    score: number | null
    validity: string | null
  }

  const PRO_URL = proUrl('station_photo')

  const props = withDefaults(defineProps<Props>(), { showProCta: true })

  const failedUrls = ref<string[]>([])
  const isLightboxOpen = ref(false)
  const activeIndex = ref(0)

  // Photos come sorted by score from the API (`photos`). Older API versions
  // only expose the single `photoUrl`, which is used as a fallback.
  const allPhotos = computed<GalleryPhoto[]>(() => {
    const list = Array.isArray(props.device?.photos) ? props.device.photos : []
    const fromList = list
      .filter((photo) => typeof photo?.url === 'string' && photo.url.trim())
      .map((photo) => ({
        url: photo.url.trim(),
        score: typeof photo.score === 'number' ? photo.score : null,
        validity: photo.validity ?? null,
      }))
      // Defensive: keep the highest-scoring photo first
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1))

    if (fromList.length > 0) return fromList

    const fallbackUrl = props.device?.photoUrl
    return typeof fallbackUrl === 'string' && fallbackUrl.trim()
      ? [{ url: fallbackUrl.trim(), score: null, validity: null }]
      : []
  })

  // Photos that failed to load are dropped from the gallery
  const photos = computed(() =>
    allPhotos.value.filter((photo) => !failedUrls.value.includes(photo.url)),
  )

  const showSection = computed(() => photos.value.length > 0)
  const hasMultiple = computed(() => photos.value.length > 1)
  const activePhoto = computed(() => photos.value[activeIndex.value])

  const activePhotoPercent = computed(() =>
    spvScoreToPercent(activePhoto.value?.score),
  )
  const activePhotoColor = computed(() =>
    spvScoreColor(activePhotoPercent.value),
  )
  const activePhotoValidity = computed(() => {
    const validity = activePhoto.value?.validity
    if (!validity) return ''
    const label = validity.replaceAll('_', ' ').trim().toLowerCase()
    return label.charAt(0).toUpperCase() + label.slice(1)
  })

  const openLightbox = (index = 0) => {
    if (!showSection.value) return
    activeIndex.value = Math.min(Math.max(index, 0), photos.value.length - 1)
    isLightboxOpen.value = true
  }

  const closeLightbox = () => {
    isLightboxOpen.value = false
  }

  const showPrevious = () => {
    const count = photos.value.length
    if (count < 2) return
    activeIndex.value = (activeIndex.value - 1 + count) % count
  }

  const showNext = () => {
    const count = photos.value.length
    if (count < 2) return
    activeIndex.value = (activeIndex.value + 1) % count
  }

  const handleImageError = (url: string) => {
    if (!failedUrls.value.includes(url)) {
      failedUrls.value = [...failedUrls.value, url]
    }
  }

  // ESC is handled by VDialog; arrows navigate between photos
  const handleKeydown = (event: KeyboardEvent) => {
    if (!isLightboxOpen.value) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      showPrevious()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      showNext()
    }
  }

  watch(
    () => [props.device?.id, props.device?.photoUrl, props.device?.photos],
    () => {
      failedUrls.value = []
      activeIndex.value = 0
      closeLightbox()
    },
  )

  // Keep the active index valid when a broken photo is removed
  watch(photos, (list) => {
    if (list.length === 0) {
      closeLightbox()
      activeIndex.value = 0
    } else if (activeIndex.value >= list.length) {
      activeIndex.value = list.length - 1
    }
  })

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
  })
</script>

<template>
  <div v-if="showSection">
    <div class="d-flex justify-space-between align-center mx-4 mt-4 mb-2">
      <h5 class="text-body-1 text-darkestBlue font-weight-bold">
        {{ hasMultiple ? 'Station Photos' : 'Station Photo' }}
      </h5>
      <SpvVerification :score="props.device?.spv_score" />
    </div>

    <VCard
      rounded="xl"
      class="station-photo__card mx-4 mt-2 overflow-hidden"
      elevation="0"
    >
      <VCardText class="pa-0">
        <button
          type="button"
          class="station-photo__frame"
          :aria-label="
            hasMultiple
              ? `View all ${photos.length} station photos`
              : 'View station photo'
          "
          @click="openLightbox(0)"
        >
          <img
            :src="photos[0].url"
            alt="Station photo"
            class="station-photo__image"
            @error="handleImageError(photos[0].url)"
          />
          <span class="station-photo__badge">
            <VIcon size="16">
              {{ hasMultiple ? 'mdi-image-multiple-outline' : 'mdi-magnify' }}
            </VIcon>
            <span v-if="hasMultiple">+{{ photos.length - 1 }}</span>
          </span>
        </button>
      </VCardText>
    </VCard>

    <div v-if="props.showProCta" class="mx-4 mt-2 mb-4 text-caption">
      <a
        :href="PRO_URL"
        target="_blank"
        rel="noopener"
        class="station-photo__cta text-primary"
      >
        Access full station data &amp; API on WeatherXM Pro
        <VIcon size="12">mdi-open-in-new</VIcon>
      </a>
    </div>

    <!-------------------------- Lightbox --------------------------->
    <VDialog
      v-model="isLightboxOpen"
      fullscreen
      transition="fade-transition"
      aria-label="Station photos"
    >
      <div
        v-if="activePhoto"
        v-touch="{ left: showNext, right: showPrevious }"
        class="station-photo__lightbox"
      >
        <div class="station-photo__lightbox-bar">
          <div class="d-flex align-center ga-2">
            <span class="station-photo__counter" aria-live="polite">
              {{ activeIndex + 1 }} / {{ photos.length }}
            </span>
            <VChip
              v-if="activePhotoPercent !== null"
              size="small"
              variant="flat"
              color="rgba(255, 255, 255, 0.14)"
              class="text-white font-weight-bold"
            >
              <VIcon start size="10" :color="activePhotoColor">
                mdi-circle
              </VIcon>
              Deployment Score {{ activePhotoPercent }}%
              <template v-if="activePhotoValidity">
                · {{ activePhotoValidity }}
              </template>
            </VChip>
          </div>
          <VBtn
            icon="mdi-close"
            variant="text"
            color="white"
            aria-label="Close photos"
            @click="closeLightbox"
          />
        </div>

        <div class="station-photo__stage" @click.self="closeLightbox">
          <VBtn
            v-if="hasMultiple"
            icon="mdi-chevron-left"
            variant="tonal"
            color="white"
            class="station-photo__nav station-photo__nav--prev"
            aria-label="Previous photo"
            @click="showPrevious"
          />
          <img
            :key="activePhoto.url"
            :src="activePhoto.url"
            :alt="`Station photo ${activeIndex + 1} of ${photos.length}`"
            class="station-photo__lightbox-image"
            @error="handleImageError(activePhoto.url)"
          />
          <VBtn
            v-if="hasMultiple"
            icon="mdi-chevron-right"
            variant="tonal"
            color="white"
            class="station-photo__nav station-photo__nav--next"
            aria-label="Next photo"
            @click="showNext"
          />
        </div>

        <div v-if="props.showProCta" class="station-photo__lightbox-footer">
          <a
            :href="PRO_URL"
            target="_blank"
            rel="noopener"
            class="station-photo__cta station-photo__cta--light"
          >
            Access full station data &amp; API on WeatherXM Pro
            <VIcon size="12">mdi-open-in-new</VIcon>
          </a>
        </div>
      </div>
    </VDialog>
  </div>
</template>

<style scoped>
  .station-photo__card {
    background-color: transparent;
  }

  .station-photo__frame {
    position: relative;
    display: block;
    width: 100%;
    height: 420px;
    padding: 0;
    border: none;
    background: none;
    border-radius: inherit;
    cursor: zoom-in;
    overflow: hidden;
  }

  .station-photo__frame:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: -2px;
  }

  .station-photo__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    display: block;
    border-radius: inherit;
    transition: transform 0.3s ease;
  }

  .station-photo__frame:hover .station-photo__image {
    transform: scale(1.02);
  }

  .station-photo__badge {
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: 0.8rem;
    font-weight: 700;
    line-height: 1.4;
  }

  @media (min-width: 440px) and (max-width: 960px) {
    .station-photo__frame {
      height: auto;
      aspect-ratio: 16 / 9;
    }
  }

  .station-photo__cta {
    text-decoration: none;
    font-weight: 600;
  }

  .station-photo__cta:hover {
    text-decoration: underline;
  }

  .station-photo__cta--light {
    color: rgba(255, 255, 255, 0.85);
    font-size: 0.8rem;
  }

  .station-photo__lightbox {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.94);
    color: #fff;
  }

  .station-photo__lightbox-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 8px 8px 20px;
  }

  .station-photo__counter {
    font-size: 0.9rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .station-photo__stage {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16px;
  }

  .station-photo__lightbox-image {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 8px;
    animation: station-photo-fade-in 0.25s ease-out;
  }

  .station-photo__nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 1;
  }

  .station-photo__nav--prev {
    left: 16px;
  }

  .station-photo__nav--next {
    right: 16px;
  }

  .station-photo__lightbox-footer {
    padding: 12px 20px 20px;
    text-align: center;
  }

  @keyframes station-photo-fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .station-photo__image,
    .station-photo__lightbox-image {
      transition: none;
      animation: none;
    }
  }
</style>
