<script setup lang="ts">
  import NoDataIcon from './NoDataIcon.vue'

  interface Props {
    gatewayOnly?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { gatewayOnly: false })

  const header = computed(() =>
    props.gatewayOnly ? 'Outdoor sensor offline' : 'Not reporting',
  )
  const text = computed(() =>
    props.gatewayOnly
      ? 'The gateway is connected, but the outdoor weather sensor is not currently reporting.'
      : 'This station is not reporting live weather right now.',
  )
</script>

<template>
  <VSheet color="top" rounded="xl" class="px-5">
    <div class="d-flex align-center" style="height: 110px">
      <!------------------ No data icon ----------------->
      <div class="d-flex justify-center d-inline reading-muted">
        <NoDataIcon />
      </div>
      <div class="d-inline pl-5">
        <!------------------ Relevant text ----------------->
        <div class="text-h6 font-weight-bold text-text">
          {{ header }}
        </div>
        <div class="text-caption font-weight-regular text-darkGrey">
          {{ text }}
        </div>
      </div>
    </div>
  </VSheet>
</template>
