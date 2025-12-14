<template>
  <v-dialog
    :model-value="show"
    max-width="400"
    persistent
  >
    <v-card class="rounded-xl pa-6 text-center">
      <v-avatar
        color="primary"
        size="80"
        class="mb-4"
      >
        <v-icon
          size="40"
          color="white"
        >
          mdi-video-plus
        </v-icon>
      </v-avatar>

      <v-card-title class="text-h6 font-weight-bold mb-2">
        Video Call Started
      </v-card-title>

      <v-card-text class="text-body-1 mb-4">
        The moderator has started the video call. Would you like to join now?
      </v-card-text>

      <v-card-actions class="d-flex flex-column pa-0">
        <v-btn
          color="primary"
          size="large"
          block
          variant="flat"
          class="mb-2"
          @click="$emit('join')"
        >
          <v-icon start>
            mdi-video
          </v-icon>
          Join Video Call
        </v-btn>

        <v-btn
          color="grey"
          size="small"
          variant="text"
          @click="$emit('dismiss')"
        >
          Maybe later
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
    show: Boolean
})

defineEmits(['join', 'dismiss'])
</script>