<template>
  <v-row
    class="video-row justify-center"
    no-gutters
  >
    <!-- Screen Share Video -->
    <v-col
      v-show="isSharingScreen"
      cols="12"
      class="d-flex justify-center align-center"
    >
      <div
        v-show="isSharingScreen"
        class="video-container"
      >
        <video
          ref="screenVideoRef"
          autoplay
          playsinline
          class="video-element"
        />
        <div class="video-label">
          Compartilhando tela
        </div>
      </div>
    </v-col>

    <!-- Main Videos -->
    <v-col
      cols="12"
      class="d-flex justify-center align-center"
    >
      <div class="videos-container">
        <!-- Local Video -->
        <div class="video-container">
          <video
            ref="localVideoRef"
            autoplay
            muted
            playsinline
            class="video-element"
          />
          
          <!-- Camera disabled overlay -->
          <div
            v-if="!isCameraEnabled"
            class="camera-disabled-overlay"
          >
            <v-icon
              size="64"
              color="white"
              class="mb-2"
            >
              mdi-video-off
            </v-icon>
            <p class="text-white">
              Camera is off
            </p>
          </div>
          
          <!-- Microphone muted indicator -->
          <div
            v-if="!isMicrophoneEnabled"
            class="mic-muted-indicator"
          >
            <v-icon
              size="24"
              color="white"
            >
              mdi-microphone-off
            </v-icon>
          </div>
          
          <!-- Video label -->
          <div class="video-label">
            Tu video
          </div>
        </div>

        <!-- Remote Video -->
        <div class="video-container">
          <div
            v-show="!callStarted"
            class="not-connected-message"
          >
            Not connected
          </div>
          <video
            v-show="callStarted"
            ref="remoteVideoRef"
            autoplay
            playsinline
            class="video-element"
          />
          
          <!-- Video label -->
          <div
            v-if="callStarted"
            class="video-label"
          >
            {{ caller ? 'Participante' : 'Moderador' }}
          </div>
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';

const props = defineProps({
  localStream: Object,   // MediaStream
  remoteStream: Object,  // MediaStream
  screenStream: Object,  // MediaStream
  isSharingScreen: Boolean,
  isCameraEnabled: Boolean,
  isMicrophoneEnabled: Boolean,
  callStarted: Boolean,
  caller: Boolean
});

// Refs for the DOM elements
const localVideoRef = ref(null);
const remoteVideoRef = ref(null);
const screenVideoRef = ref(null);

// Helper function to assign streams to video elements
const assignStream = (element, stream) => {
  if (element && stream) {
    element.srcObject = stream;
  } else if (element) {
    element.srcObject = null;
  }
};

// Watch for stream changes and update DOM
watch(() => props.localStream, (newStream) => assignStream(localVideoRef.value, newStream), { immediate: true });
watch(() => props.remoteStream, (newStream) => assignStream(remoteVideoRef.value, newStream), { immediate: true });
watch(() => props.screenStream, (newStream) => assignStream(screenVideoRef.value, newStream), { immediate: true });

// Also check on mount (in case props are already there)
onMounted(() => {
  assignStream(localVideoRef.value, props.localStream);
  assignStream(remoteVideoRef.value, props.remoteStream);
  assignStream(screenVideoRef.value, props.screenStream);
});
</script>

<style scoped>
.video-row {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  min-height: 400px;
  flex: 0 0 auto;
}

.videos-container {
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  width: 100%;
}

.not-connected-message {
  border: 3px solid rgb(var(--v-theme-primary));
  border-radius: 16px;
  background-color: #333;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 400px;
  padding: 1rem;
  box-sizing: border-box;
  font-size: 1.1rem;
  font-weight: 500;
}

.video-element {
  width: 100%;
  height: 400px;
  object-fit: cover;
  border: 3px solid rgb(var(--v-theme-primary));
  border-radius: 16px;
  box-sizing: border-box;
}

.video-container {
  position: relative;
  flex: 1;
  max-width: 500px;
  min-width: 300px;
  height: 400px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  border-radius: 16px;
  overflow: hidden;
}

.video-label {
  position: absolute;
  bottom: 12px;
  left: 12px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  backdrop-filter: blur(4px);
  z-index: 20;
}

.camera-disabled-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.mic-muted-indicator {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(234, 67, 53, 0.9);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 15;
  backdrop-filter: blur(4px);
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .video-row {
    padding: 10px;
  }
  
  .videos-container {
    gap: 10px;
    flex-direction: row;
  }
  
  .video-container {
    height: 250px;
    max-width: 350px;
    min-width: 200px;
  }
  
  .video-element {
    height: 250px;
  }
  
  .not-connected-message {
    height: 250px;
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .videos-container {
    gap: 8px;
  }
  
  .video-container {
    height: 180px;
    max-width: 280px;
    min-width: 150px;
  }
  
  .video-element {
    height: 180px;
  }
  
  .not-connected-message {
    height: 180px;
    font-size: 0.85rem;
  }
}
</style>