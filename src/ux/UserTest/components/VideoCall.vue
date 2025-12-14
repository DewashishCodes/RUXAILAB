<template>
  <v-container fluid class="video-call-container mt-6" :class="{ 'panel-open': showSidePanel }">
    <!-- Videos Row -->
    <VideoGrid :local-stream="localStream" :remote-stream="remoteStream" :screen-stream="screenStream"
      :is-sharing-screen="isSharingScreen" :is-camera-enabled="isCameraEnabled"
      :is-microphone-enabled="isMicrophoneEnabled" :call-started="callStarted" :caller="caller" />

    <!-- Participant Join Controls Row (completely separate from videos) -->
    <v-row v-if="!caller && !callStarted" class="participant-controls-row" justify="center" no-gutters>
      <v-col cols="12" class="participant-controls-container">
        <div class="participant-controls-content">
          <!-- Single Unified Join Button -->
          <v-btn :color="roomExists ? 'primary' : 'warning'" size="x-large" class="join-room-btn"
            :disabled="!roomExists" :variant="roomExists ? 'flat' : 'outlined'" @click="answerCall">
            <template v-if="!roomExists">
              <v-progress-circular indeterminate size="20" width="2" class="me-2" />
              <v-icon start size="24">
                mdi-clock-outline
              </v-icon>
              Waiting for moderator...
            </template>
            <template v-else>
              <v-icon start size="24">
                mdi-video
              </v-icon>
              Join Room
            </template>
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <!-- Modular Bottom Control Bar -->
    <MediaControls :is-camera-enabled="isCameraEnabled" :is-microphone-enabled="isMicrophoneEnabled"
      :is-sharing-screen="isSharingScreen" :caller="caller" :call-started="callStarted"
      :show-stepper-panel="showStepperPanel" :show-side-panel="showSidePanel" @toggle-camera="toggleCamera"
      @toggle-microphone="toggleMicrophone" @handle-screen-share="handleScreenShare" @start-call="startCall"
      @end-call="endCall" @toggle-stepper-panel="toggleStepperPanel" @toggle-side-panel="toggleSidePanel" />

    <!-- Side bar -->
    <SessionSidebar :show-side-panel="showSidePanel" :show-stepper-panel="showStepperPanel" :call-started="callStarted"
      :caller="caller" :is-camera-enabled="isCameraEnabled" :is-microphone-enabled="isMicrophoneEnabled"
      :is-sharing-screen="isSharingScreen" :current-stepper-value="currentStepperValue"
      :current-task-index="currentTaskIndex" :task-dropdown-items="taskDropdownItems"
      :has-user-tasks="!!test?.testStructure?.userTasks" @toggle-side-panel="toggleSidePanel"
      @toggle-stepper-panel="toggleStepperPanel" @close-panels="closePanels" @toggle-camera="toggleCamera"
      @toggle-microphone="toggleMicrophone" @handle-screen-share="handleScreenShare"
      @proceed-to-next-step="proceedToNextStep" @end-call="endCall" @go-to-step="goToStep"
      @go-to-specific-task="goToSpecificTask" />

    <!-- Join Room Dialog for Participants -->
    <JoinRoomDialog :show="showJoinDialog" @join="joinRoomFromDialog" @dismiss="dismissJoinDialog" />
  </v-container>
</template>

<script setup>
import { computed } from 'vue';
import { onMounted } from 'vue';

// Components for UI 
import MediaControls from '@/ux/UserTest/components/MediaControls.vue';
import VideoGrid from '@/ux/UserTest/components/VideoGrid.vue';
import SessionSidebar from '@/ux/UserTest/components/SessionSidebar.vue';
import JoinRoomDialog from '@/ux/UserTest/components/JoinRoomDialog.vue';

// Logic composable for WebRTC
import { useWebRTC } from '@/ux/UserTest/composables/useWebRTC';

// Props
const props = defineProps({
  caller: Boolean,
  roomId: String,
  currentGlobalIndex: Number,
  currentTaskIndex: Number,
  test: Object,
  localTestAnswer: Object,
});

const emit = defineEmits([
  'setRemoteStream',
  'proceedToNextStep',
  'stepSelected'
]);

// --- USE THE COMPOSABLE ---
const {
  localStream, remoteStream, screenStream,
  callStarted, roomExists, showJoinDialog,
  isCameraEnabled, isMicrophoneEnabled, isSharingScreen,
  init, startCall, answerCall, endCall,
  toggleCamera, toggleMicrophone, handleScreenShare
} = useWebRTC(props, emit);


// --- UI LOGIC (Side Panels & Stepper) ---
// This remains here because it is purely UI state, not WebRTC logic
import { ref } from 'vue';

const showSidePanel = ref(false);
const showStepperPanel = ref(false);

const toggleSidePanel = () => {
  showSidePanel.value = !showSidePanel.value;
  if (showSidePanel.value) showStepperPanel.value = false;
};

const toggleStepperPanel = () => {
  showStepperPanel.value = !showStepperPanel.value;
  if (showStepperPanel.value) showSidePanel.value = false;
};

const closePanels = () => {
  showSidePanel.value = false;
  showStepperPanel.value = false;
};

// Stepper Computations
const currentStepperValue = computed(() => {
  const globalIndex = props.currentGlobalIndex;
  const taskIndex = props.currentTaskIndex || 0;
  if (globalIndex === 0) return -1;
  if (globalIndex === 1 && taskIndex === 0) return 0;
  if (globalIndex === 2 && taskIndex === 0) return 1;
  if (globalIndex === 3 && taskIndex === 0) return 2;
  if (globalIndex === 4 && taskIndex >= 0) return 2;
  if (globalIndex === 5) return 3;
  if (globalIndex === 6) return 4;
  return 0;
});

const taskDropdownItems = computed(() => {
  if (!props.test?.testStructure?.userTasks) return [];
  return props.test.testStructure.userTasks.map((task, index) => ({
    title: `Task ${index + 1}: ${task.name || task.title || `User Task ${index + 1}`}`,
    index: index,
  }));
});

// Stepper Navigation
const goToStep = (stepType) => {
  if (!props.caller) return;
  let globalIndex = 0;
  switch (stepType) {
    case 'consent': globalIndex = 1; break;
    case 'pretest': globalIndex = 2; break;
    case 'tasks': globalIndex = 4; break;
    case 'posttest': globalIndex = 5; break;
    case 'completion': globalIndex = 6; break;
  }
  emit('stepSelected', { globalIndex, taskIndex: 0, stepType });
};

const goToSpecificTask = (taskIndex) => {
  if (!props.caller) return;
  emit('stepSelected', { globalIndex: 4, taskIndex, stepType: 'tasks' });
};

const proceedToNextStep = () => {
  emit('proceedToNextStep');
};

const joinRoomFromDialog = () => {
  showJoinDialog.value = false;
  answerCall();
};

const dismissJoinDialog = () => {
  showJoinDialog.value = false;
};

// Start WebRTC on mount
onMounted(() => {
  init();
});
</script>

<style scoped>
/* 1. LAYOUT CONTAINER STYLES (Keep this!) */
.video-call-container {
  display: flex;
  flex-direction: column;
  min-height: auto;
  transition: margin-right 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
}

/* Adjust content when panel is open on desktop */
@media (min-width: 769px) {
  .video-call-container.panel-open {
    margin-right: 400px;
  }
}

.v-container {
  padding-top: 0;
  padding-bottom: 0;
}

/* 2. PARTICIPANT JOIN BUTTON STYLES (Keep this!) */
.participant-controls-row {
  margin-top: 40px;
  margin-bottom: 24px;
  min-height: 120px;
  flex: 0 0 auto;
  clear: both;
  position: relative;
  width: 100%;
}

.participant-controls-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 !important;
  width: 100%;
}

.participant-controls-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  width: 100%;
  max-width: 400px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  border: 2px solid rgba(25, 118, 210, 0.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin: 0 auto;
}

.join-room-btn {
  width: 100%;
  max-width: 300px;
  height: 56px !important;
  border-radius: 28px !important;
  font-size: 1.1rem !important;
  font-weight: 600 !important;
  text-transform: none !important;
  box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3) !important;
  transition: all 0.3s ease !important;
}

.join-room-btn:hover:not(:disabled) {
  transform: translateY(-2px) !important;
  box-shadow: 0 8px 20px rgba(25, 118, 210, 0.4) !important;
}

.join-room-btn:disabled {
  opacity: 0.6 !important;
  cursor: not-allowed !important;
}
</style>