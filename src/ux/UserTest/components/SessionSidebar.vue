<template>
  <div>
    <!-- Tools & Participants Panel -->
    <div
      class="side-panel"
      :class="{ 'side-panel-open': showSidePanel }"
    >
      <div class="side-panel-header">
        <h3>Panel de Herramientas</h3>
        <v-btn
          icon
          size="small"
          variant="text"
          class="close-btn"
          @click="$emit('toggleSidePanel')"
        >
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <div class="side-panel-content">
        <!-- Session Controls Section -->
        <div class="panel-section">
          <h4>Control de Sesión</h4>

          <div
            v-if="!callStarted"
            class="session-controls"
          >
            <div
              v-if="!caller"
              class="participant-info"
            >
              <p class="text-body-2 mb-0">
                <v-icon
                  start
                  size="16"
                >
                  mdi-information
                </v-icon>
                Join room controls are now in the main interface above
              </p>
            </div>
          </div>

          <div
            v-else
            class="session-controls"
          >
            <v-btn
              v-if="caller"
              color="success"
              size="large"
              block
              class="mb-3"
              @click="$emit('proceedToNextStep')"
            >
              <v-icon start>
                mdi-arrow-right
              </v-icon>
              Proceed to Next Step
            </v-btn>

            <v-btn
              color="error"
              size="large"
              block
              variant="outlined"
              @click="$emit('endCall')"
            >
              <v-icon start>
                mdi-phone-hangup
              </v-icon>
              End Call
            </v-btn>

            <div class="status-message">
              <v-chip
                color="green"
                size="small"
                class="mb-2"
              >
                <v-icon
                  start
                  size="16"
                >
                  mdi-phone
                </v-icon>
                Llamada activa
              </v-chip>
            </div>
          </div>
        </div>

        <!-- Participants List -->
        <div class="panel-section">
          <h4>Participantes</h4>
          <div class="participant-item">
            <v-avatar
              size="32"
              :color="caller ? 'blue' : 'green'"
            >
              <v-icon color="white">
                {{ caller ? 'mdi-account-star' : 'mdi-account' }}
              </v-icon>
            </v-avatar>
            <div class="participant-info">
              <span class="participant-name">{{ caller ? 'Moderador (Tú)' : 'Participante (Tú)' }}</span>
              <div class="participant-status">
                <v-chip
                  v-if="isCameraEnabled"
                  size="x-small"
                  color="green"
                >
                  Cámara
                </v-chip>
                <v-chip
                  v-else
                  size="x-small"
                  color="red"
                >
                  Sin cámara
                </v-chip>
                <v-chip
                  v-if="isMicrophoneEnabled"
                  size="x-small"
                  color="green"
                  class="ml-1"
                >
                  Micrófono
                </v-chip>
                <v-chip
                  v-else
                  size="x-small"
                  color="red"
                  class="ml-1"
                >
                  Sin micrófono
                </v-chip>
              </div>
            </div>
          </div>
          <div
            v-if="callStarted"
            class="participant-item"
          >
            <v-avatar
              size="32"
              :color="caller ? 'green' : 'blue'"
            >
              <v-icon color="white">
                {{ caller ? 'mdi-account' : 'mdi-account-star' }}
              </v-icon>
            </v-avatar>
            <div class="participant-info">
              <span class="participant-name">{{ caller ? 'Participante' : 'Moderador' }}</span>
              <div class="participant-status">
                <v-chip
                  size="x-small"
                  color="green"
                >
                  Conectado
                </v-chip>
              </div>
            </div>
          </div>
        </div>

        <!-- Configuration List -->
        <div class="panel-section">
          <h4>Configuración</h4>
          <v-list density="compact">
            <v-list-item @click="$emit('toggleCamera')">
              <template #prepend>
                <v-icon :color="isCameraEnabled ? 'green' : 'red'">
                  {{ isCameraEnabled ? 'mdi-video' : 'mdi-video-off' }}
                </v-icon>
              </template>
              <v-list-item-title>
                {{ isCameraEnabled ? 'Desactivar cámara' : 'Activar cámara' }}
              </v-list-item-title>
            </v-list-item>
            <v-list-item @click="$emit('toggleMicrophone')">
              <template #prepend>
                <v-icon :color="isMicrophoneEnabled ? 'green' : 'red'">
                  {{ isMicrophoneEnabled ? 'mdi-microphone' : 'mdi-microphone-off' }}
                </v-icon>
              </template>
              <v-list-item-title>
                {{ isMicrophoneEnabled ? 'Silenciar micrófono' : 'Activar micrófono' }}
              </v-list-item-title>
            </v-list-item>
            <v-list-item
              v-if="callStarted"
              @click="$emit('handleScreenShare')"
            >
              <template #prepend>
                <v-icon :color="isSharingScreen ? 'blue' : 'grey'">
                  {{ isSharingScreen ? 'mdi-monitor-off' : 'mdi-monitor-screenshot' }}
                </v-icon>
              </template>
              <v-list-item-title>
                {{ isSharingScreen ? 'Detener compartir pantalla' : 'Compartir pantalla' }}
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </div>
      </div>
    </div>

    <!-- Stepper Progress Panel -->
    <div
      class="stepper-panel"
      :class="{ 'stepper-panel-open': showStepperPanel }"
    >
      <div class="stepper-panel-header">
        <h3>Test Progress</h3>
        <v-btn
          icon
          size="small"
          variant="text"
          class="close-btn"
          @click="$emit('toggleStepperPanel')"
        >
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <div class="stepper-panel-content">
        <div
          v-if="!caller"
          class="moderator-notice"
        >
          <v-chip
            size="small"
            color="orange"
            class="mb-4"
          >
            <v-icon
              start
              size="16"
            >
              mdi-information
            </v-icon>
            Solo el moderador puede cambiar los pasos
          </v-chip>
        </div>

        <div class="custom-stepper">
          <!-- Steps Loop could be optimized, but keeping manual structure for now to match original logic -->

          <!-- Step 1: Consent -->
          <div
            class="step-item"
            :class="{ 'step-active': currentStepperValue === 0, 'step-completed': currentStepperValue >= 1, 'step-clickable': caller }"
            @click="caller && $emit('goToStep', 'consent')"
          >
            <div class="step-indicator">
              <div class="step-number">
                <v-icon
                  v-if="currentStepperValue >= 1"
                  color="white"
                  size="16"
                >
                  mdi-check
                </v-icon>
                <span v-else>1</span>
              </div>
              <div
                v-if="currentStepperValue >= 1"
                class="step-line"
              />
            </div>
            <div class="step-content">
              <h4 class="step-title">
                Consent
              </h4>
              <p class="step-description">
                User consent and agreement
              </p>
            </div>
          </div>

          <!-- Step 2: Pre-test -->
          <div
            class="step-item"
            :class="{ 'step-active': currentStepperValue === 1, 'step-completed': currentStepperValue >= 2, 'step-clickable': caller }"
            @click="caller && $emit('goToStep', 'pretest')"
          >
            <div class="step-indicator">
              <div class="step-number">
                <v-icon
                  v-if="currentStepperValue >= 2"
                  color="white"
                  size="16"
                >
                  mdi-check
                </v-icon>
                <span v-else>2</span>
              </div>
              <div
                v-if="currentStepperValue >= 2"
                class="step-line"
              />
            </div>
            <div class="step-content">
              <h4 class="step-title">
                Pre-test
              </h4>
              <p class="step-description">
                Initial questionnaire
              </p>
            </div>
          </div>

          <!-- Step 3: Tasks -->
          <div
            class="step-item"
            :class="{ 'step-active': currentStepperValue === 2, 'step-completed': currentStepperValue >= 3, 'step-clickable': caller }"
            @click="caller && $emit('goToStep', 'tasks')"
          >
            <div class="step-indicator">
              <div class="step-number">
                <v-icon
                  v-if="currentStepperValue >= 3"
                  color="white"
                  size="16"
                >
                  mdi-check
                </v-icon>
                <span v-else>3</span>
              </div>
              <div
                v-if="currentStepperValue >= 3"
                class="step-line"
              />
            </div>
            <div class="step-content">
              <h4 class="step-title">
                Tasks
              </h4>
              <p class="step-description">
                User testing tasks
              </p>

              <!-- Task Dropdown -->
              <div
                v-if="currentStepperValue === 2 && caller && hasUserTasks"
                class="tasks-dropdown mt-3"
              >
                <v-select
                  :items="taskDropdownItems"
                  :model-value="currentTaskIndex"
                  item-title="title"
                  item-value="index"
                  variant="outlined"
                  density="compact"
                  hide-details
                  class="task-selector"
                  placeholder="Select a task"
                  prepend-inner-icon="mdi-format-list-bulleted"
                  @update:model-value="(val) => $emit('goToSpecificTask', val)"
                >
                  <template #item="{ props, item }">
                    <v-list-item
                      v-bind="props"
                      :title="item.raw.title"
                    >
                      <template #prepend>
                        <v-icon
                          size="20"
                          :color="item.raw.index < currentTaskIndex ? 'success' : item.raw.index === currentTaskIndex ? 'primary' : 'grey'"
                        >
                          {{ item.raw.index < currentTaskIndex ? 'mdi-check-circle' :
                            item.raw.index ===currentTaskIndex ? 'mdi-play-circle'
                            : 'mdi-circle-outline' }}
                        </v-icon>
                      </template>
                    </v-list-item>
                  </template>
                </v-select>
              </div>
            </div>
          </div>

          <!-- Step 4: Post-test -->
          <div
            class="step-item"
            :class="{ 'step-active': currentStepperValue === 3, 'step-completed': currentStepperValue >= 4, 'step-clickable': caller }"
            @click="caller && $emit('goToStep', 'posttest')"
          >
            <div class="step-indicator">
              <div class="step-number">
                <v-icon
                  v-if="currentStepperValue >= 4"
                  color="white"
                  size="16"
                >
                  mdi-check
                </v-icon>
                <span v-else>4</span>
              </div>
              <div
                v-if="currentStepperValue >= 4"
                class="step-line"
              />
            </div>
            <div class="step-content">
              <h4 class="step-title">
                Post-test
              </h4>
              <p class="step-description">
                Final questionnaire
              </p>
            </div>
          </div>

          <!-- Step 5: Completion -->
          <div
            class="step-item"
            :class="{ 'step-active': currentStepperValue === 4, 'step-completed': currentStepperValue === 5, 'step-clickable': caller }"
            @click="caller && $emit('goToStep', 'completion')"
          >
            <div class="step-indicator">
              <div class="step-number">
                <v-icon
                  v-if="currentStepperValue === 5"
                  color="white"
                  size="16"
                >
                  mdi-check
                </v-icon>
                <span v-else>5</span>
              </div>
            </div>
            <div class="step-content">
              <h4 class="step-title">
                Completion
              </h4>
              <p class="step-description">
                Test finished
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Overlay for panels -->
    <div
      v-if="showSidePanel || showStepperPanel"
      class="panel-overlay"
      @click="$emit('closePanels')"
    />
  </div>
</template>

<script setup>
defineProps({
    showSidePanel: Boolean,
    showStepperPanel: Boolean,
    callStarted: Boolean,
    caller: Boolean,
    isCameraEnabled: Boolean,
    isMicrophoneEnabled: Boolean,
    isSharingScreen: Boolean,
    currentStepperValue: Number,
    currentTaskIndex: Number,
    taskDropdownItems: {
        type: Array,
        default: () => []
    },
    hasUserTasks: Boolean
})

defineEmits([
    'toggleSidePanel',
    'toggleStepperPanel',
    'closePanels',
    'toggleCamera',
    'toggleMicrophone',
    'handleScreenShare',
    'proceedToNextStep',
    'endCall',
    'goToStep',
    'goToSpecificTask'
])
</script>

<style scoped>
/* Side Panel */
.side-panel {
    position: fixed;
    top: 0;
    right: -400px;
    width: 400px;
    height: 100vh;
    background: white;
    box-shadow: -4px 0 20px rgba(0, 0, 0, 0.3);
    z-index: 1500;
    transition: right 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
    display: flex;
    flex-direction: column;
}

.side-panel-open {
    right: 0;
}

.side-panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid #e0e0e0;
    background: #f5f5f5;
}

.side-panel-header h3 {
    margin: 0;
    color: #333;
    font-size: 1.25rem;
    font-weight: 600;
}

.close-btn {
    color: #666 !important;
}

.side-panel-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
}

/* Stepper Panel */
.stepper-panel {
    position: fixed;
    top: 0;
    right: -350px;
    width: 350px;
    height: 100vh;
    background: white;
    box-shadow: -4px 0 20px rgba(0, 0, 0, 0.3);
    z-index: 1600;
    transition: right 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
    display: flex;
    flex-direction: column;
}

.stepper-panel-open {
    right: 0;
}

.stepper-panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid #e0e0e0;
    background: #f5f5f5;
}

.stepper-panel-header h3 {
    margin: 0;
    color: #333;
    font-size: 1.25rem;
    font-weight: 600;
}

.stepper-panel-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
}

/* Custom Stepper Styles */
.custom-stepper {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.step-item {
    display: flex;
    align-items: flex-start;
    padding: 16px 12px;
    border-radius: 12px;
    transition: all 0.3s ease;
    border: 2px solid transparent;
    position: relative;
}

.step-clickable {
    cursor: pointer;
}

.step-clickable:hover {
    background-color: rgba(var(--v-theme-primary), 0.05);
    border-color: rgba(var(--v-theme-primary), 0.2);
    transform: translateX(4px);
}

.step-active {
    background-color: rgba(var(--v-theme-primary), 0.1);
    border-color: rgba(var(--v-theme-primary), 0.3);
}

.step-completed {
    background-color: rgba(var(--v-theme-success), 0.05);
    border-color: rgba(var(--v-theme-success), 0.2);
}

.step-indicator {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-right: 16px;
    position: relative;
}

.step-number {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 0.9rem;
    transition: all 0.3s ease;
    background-color: #e0e0e0;
    color: #666;
    border: 3px solid #e0e0e0;
}

.step-active .step-number {
    background-color: rgba(var(--v-theme-primary), 1);
    color: white;
    border-color: rgba(var(--v-theme-primary), 1);
    box-shadow: 0 0 0 4px rgba(var(--v-theme-primary), 0.2);
}

.step-completed .step-number {
    background-color: rgba(var(--v-theme-success), 1);
    color: white;
    border-color: rgba(var(--v-theme-success), 1);
}

.step-line {
    width: 3px;
    height: 30px;
    background-color: rgba(var(--v-theme-success), 1);
    margin-top: 8px;
    border-radius: 2px;
}

.step-content {
    flex: 1;
    padding-top: 4px;
}

.step-title {
    margin: 0 0 4px 0;
    font-size: 1.1rem;
    font-weight: 600;
    color: #333;
    transition: color 0.3s ease;
}

.step-description {
    margin: 0;
    font-size: 0.875rem;
    color: #666;
    line-height: 1.4;
}

.step-active .step-title {
    color: rgba(var(--v-theme-primary), 1);
}

.step-completed .step-title {
    color: rgba(var(--v-theme-success), 1);
}

.step-clickable:hover .step-title {
    color: rgba(var(--v-theme-primary), 1);
}

.step-clickable:hover .step-number {
    transform: scale(1.1);
    box-shadow: 0 2px 12px rgba(var(--v-theme-primary), 0.3);
}

.moderator-notice {
    text-align: center;
    margin-bottom: 16px;
}

.tasks-dropdown {
    margin-top: 12px;
}

.task-selector {
    font-size: 0.875rem;
}

.task-selector :deep(.v-field) {
    border-radius: 8px;
    background-color: rgba(var(--v-theme-surface), 0.8);
}

.task-selector :deep(.v-field__input) {
    font-size: 0.875rem;
    min-height: 36px;
    padding-top: 8px;
    padding-bottom: 8px;
}

.panel-section {
    margin-bottom: 32px;
}

.panel-section h4 {
    color: #333;
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #e0e0e0;
}

.participant-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 0;
    color: #333;
}

.participant-info {
    flex: 1;
}

.participant-name {
    font-size: 0.9rem;
    font-weight: 500;
    display: block;
    margin-bottom: 4px;
}

.participant-status {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
}

.session-controls {
    margin-bottom: 16px;
}

.status-message {
    text-align: center;
    margin-top: 12px;
}

/* Panel overlay for mobile */
.panel-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1400;
    display: none;
}

@media (max-width: 768px) {

    .side-panel,
    .stepper-panel {
        width: 100%;
        right: -100%;
    }

    .panel-overlay {
        display: block;
    }
}
</style>