<template>
  <div class="bottom-control-bar">
    <div class="control-bar-layout">
      <!-- Left side - spacer -->
      <div class="control-bar-left" />
      
      <!-- Center - main controls -->
      <div class="control-buttons-container">
        <!-- Camera toggle button -->
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              :class="{ 'control-btn-disabled': !isCameraEnabled, 'control-btn-enabled': isCameraEnabled }" 
              class="control-btn" 
              icon 
              size="large"
              @click="$emit('toggleCamera')"
            >
              <v-icon size="28">
                {{ isCameraEnabled ? 'mdi-video' : 'mdi-video-off' }}
              </v-icon>
            </v-btn>
          </template>
          <span>{{ isCameraEnabled ? 'Turn off camera' : 'Turn on camera' }}</span>
        </v-tooltip>

        <!-- Microphone toggle button -->
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              :class="{ 'control-btn-disabled': !isMicrophoneEnabled, 'control-btn-enabled': isMicrophoneEnabled }" 
              class="control-btn" 
              icon 
              size="large"
              @click="$emit('toggleMicrophone')"
            >
              <v-icon size="28">
                {{ isMicrophoneEnabled ? 'mdi-microphone' : 'mdi-microphone-off' }}
              </v-icon>
            </v-btn>
          </template>
          <span>{{ isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone' }}</span>
        </v-tooltip>

        <!-- Screen share button -->
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              :class="{ 'control-btn-active': isSharingScreen, 'control-btn-enabled': !isSharingScreen }" 
              class="control-btn" 
              icon 
              size="large"
              @click="$emit('handleScreenShare')"
            >
              <v-icon size="28">
                {{ isSharingScreen ? 'mdi-monitor-off' : 'mdi-monitor-screenshot' }}
              </v-icon>
            </v-btn>
          </template>
          <span>{{ isSharingScreen ? 'Stop sharing screen' : 'Share screen' }}</span>
        </v-tooltip>
      </div>
      
      <!-- Right side - panel toggles -->
      <div class="control-bar-right">
        <!-- Open Room button (for moderator) -->
        <v-tooltip
          v-if="caller && !callStarted"
          location="top"
        >
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              color="success"
              class="control-btn control-btn-primary me-2" 
              size="large"
              @click="$emit('startCall')"
            >
              <v-icon
                start
                size="20"
              >
                mdi-video-plus
              </v-icon>
              Open Room
            </v-btn>
          </template>
          <span>Start the video call session</span>
        </v-tooltip>

        <!-- End Call button (for moderator when call is active) -->
        <v-tooltip
          v-if="caller && callStarted"
          location="top"
        >
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              color="error"
              class="control-btn control-btn-danger me-2" 
              size="large"
              @click="$emit('endCall')"
            >
              <v-icon
                start
                size="20"
              >
                mdi-phone-hangup
              </v-icon>
              End Call
            </v-btn>
          </template>
          <span>End the video call session</span>
        </v-tooltip>

        <!-- End Call button (for participant when call is active) -->
        <v-tooltip
          v-if="!caller && callStarted"
          location="top"
        >
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              color="error"
              class="control-btn control-btn-danger me-2" 
              size="large"
              @click="$emit('endCall')"
            >
              <v-icon
                start
                size="20"
              >
                mdi-phone-hangup
              </v-icon>
              Leave Call
            </v-btn>
          </template>
          <span>Leave the video call session</span>
        </v-tooltip>

        <!-- Stepper menu button -->
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              :class="{ 'control-btn-active': showStepperPanel, 'control-btn-enabled': !showStepperPanel }" 
              class="control-btn" 
              icon 
              size="large"
              @click="$emit('toggleStepperPanel')"
            >
              <v-icon size="28">
                mdi-format-list-numbered
              </v-icon>
            </v-btn>
          </template>
          <span>{{ showStepperPanel ? 'Hide steps' : 'Show steps' }}</span>
        </v-tooltip>

        <!-- Side panel toggle button -->
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn 
              v-bind="props"
              :class="{ 'control-btn-active': showSidePanel, 'control-btn-enabled': !showSidePanel }" 
              class="control-btn" 
              icon 
              size="large"
              @click="$emit('toggleSidePanel')"
            >
              <v-icon size="28">
                mdi-account-group
              </v-icon>
            </v-btn>
          </template>
          <span>{{ showSidePanel ? 'Hide panel' : 'Show panel' }}</span>
        </v-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  isCameraEnabled: Boolean,
  isMicrophoneEnabled: Boolean,
  isSharingScreen: Boolean,
  caller: Boolean,
  callStarted: Boolean,
  showStepperPanel: Boolean,
  showSidePanel: Boolean
})

defineEmits([
  'toggleCamera',
  'toggleMicrophone',
  'handleScreenShare',
  'startCall',
  'endCall',
  'toggleStepperPanel',
  'toggleSidePanel'
])
</script>

<style scoped>
/* Fixed Bottom Control Bar */
.bottom-control-bar {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  max-width: 800px;
  width: calc(100% - 32px);
  background: rgba(var(--v-theme-primary), 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  padding: 12px 20px;
  z-index: 1000;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.control-bar-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.control-bar-left {
  flex: 0 0 120px;
  display: flex;
  justify-content: center;
}

.control-bar-right {
  flex: 0 0 120px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.control-buttons-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: white;
}

/* Control button styles */
.control-btn {
  width: 48px !important;
  height: 48px !important;
  border-radius: 50% !important;
  transition: all 0.2s ease !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2) !important;
}

.control-btn-enabled {
  background: rgba(255, 255, 255, 0.1) !important;
  color: white !important;
  border: 2px solid rgba(255, 255, 255, 0.2) !important;
}

.control-btn-enabled:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
  transform: scale(1.05) !important;
}

.control-btn-disabled {
  background: #ea4335 !important;
  color: white !important;
  border: 2px solid #ea4335 !important;
}

.control-btn-disabled:hover {
  background: #d93025 !important;
  border-color: #d93025 !important;
  transform: scale(1.05) !important;
}

.control-btn-active {
  background: #1976d2 !important;
  color: white !important;
  border: 2px solid #1976d2 !important;
}

.control-btn-active:hover {
  background: #1565c0 !important;
  border-color: #1565c0 !important;
  transform: scale(1.05) !important;
}

.control-btn-primary {
  width: auto !important;
  height: 48px !important;
  border-radius: 24px !important;
  padding: 0 20px !important;
  background: #4caf50 !important;
  color: white !important;
  border: none !important;
  font-weight: 600 !important;
  text-transform: none !important;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3) !important;
}

.control-btn-primary:hover {
  background: #45a049 !important;
  transform: scale(1.05) !important;
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4) !important;
}

.control-btn-danger {
  width: auto !important;
  height: 48px !important;
  border-radius: 24px !important;
  padding: 0 20px !important;
  background: #f44336 !important;
  color: white !important;
  border: none !important;
  font-weight: 600 !important;
  text-transform: none !important;
  box-shadow: 0 4px 12px rgba(244, 67, 54, 0.3) !important;
}

.control-btn-danger:hover {
  background: #d32f2f !important;
  transform: scale(1.05) !important;
  box-shadow: 0 6px 16px rgba(244, 67, 54, 0.4) !important;
}

@media (max-width: 768px) {
  .control-bar-left {
    flex: 0 0 60px;
  }
  
  .control-bar-right {
    flex: 0 0 60px;
    flex-direction: row;
    gap: 12px;
  }
  
  .bottom-control-bar {
    bottom: 12px;
    width: calc(100% - 24px);
    padding: 10px 14px;
    border-radius: 20px;
  }
}

@media (max-width: 480px) {
  .bottom-control-bar {
    bottom: 8px;
    width: calc(100% - 16px);
    padding: 8px 10px;
    border-radius: 16px;
  }
}
</style>