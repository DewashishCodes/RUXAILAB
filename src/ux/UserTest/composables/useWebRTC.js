import { ref, onBeforeUnmount } from 'vue';
import { database } from '@/app/plugins/firebase/index';
import { ref as dbRef, set, onValue, push, get, onDisconnect, off } from 'firebase/database';

export function useWebRTC(props, emit) {
    // --- STATE ---
    const localStream = ref(null);
    const remoteStream = ref(null);
    const screenStream = ref(null);
    const peerConnection = ref(null);

    const callStarted = ref(false);
    const roomExists = ref(false);
    const showJoinDialog = ref(false);

    const isCameraEnabled = ref(true);
    const isMicrophoneEnabled = ref(true);
    const isSharingScreen = ref(false);

    // --- HELPER: Detect Devices ---
    const detectDevices = async () => {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const hasCam = devices.some(d => d.kind === 'videoinput');
            const hasMic = devices.some(d => d.kind === 'audioinput');
            return { hasCam, hasMic };
        } catch (e) {
            console.warn('enumerateDevices failed:', e);
            return { hasCam: false, hasMic: false };
        }
    };

    // --- LOGIC: Initialize ---
    const init = async () => {
        // Setup for peer connection
        peerConnection.value = new RTCPeerConnection({
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        });

        // Incoming track handler
        peerConnection.value.ontrack = (event) => {
            console.log('New track arrived:', event.streams[0].getTracks());
            if (remoteStream.value !== event.streams[0]) {
                remoteStream.value = event.streams[0];
                emit('setRemoteStream', event.streams[0]);
            }
        };

        // Handle ICE Candidates
        peerConnection.value.onicecandidate = async (event) => {
            if (!event.candidate) return;
            await push(dbRef(database, `calls/${props.roomId}/candidates`), event.candidate.toJSON());
        };

        // Handle Disconnects
        peerConnection.value.oniceconnectionstatechange = async () => {
            if (props.caller && peerConnection.value.iceConnectionState === 'disconnected') {
                console.log('Caller disconnected. Restarting...');
                await restartCall();
            }
        };

        // Local media setup
        const { hasCam, hasMic } = await detectDevices();

        // Handle no media devices
        if (!hasCam) peerConnection.value.addTransceiver('video', { direction: 'recvonly' });
        if (!hasMic) peerConnection.value.addTransceiver('audio', { direction: 'recvonly' });

        if (!localStream.value) {
            try {
                if (hasCam || hasMic) {
                    localStream.value = await navigator.mediaDevices.getUserMedia({ video: hasCam, audio: hasMic });
                    isCameraEnabled.value = hasCam;
                    isMicrophoneEnabled.value = hasMic;
                } else {
                    localStream.value = new MediaStream();
                }
            } catch (err) {
                console.error('Media access error:', err);
                localStream.value = new MediaStream();
            }
        }

        // Add tracks to connection
        localStream.value.getTracks().forEach(track => {
            peerConnection.value.addTrack(track, localStream.value);
        });

        // Room Listeners (Callee only)
        if (!props.caller) {
            const roomRef = dbRef(database, `calls/${props.roomId}`);
            onValue(roomRef, (snapshot) => {
                const wasRoomAvailable = roomExists.value;
                roomExists.value = snapshot.exists();

                if (!wasRoomAvailable && roomExists.value && !callStarted.value) {
                    showJoinDialog.value = true;
                }

                if (!snapshot.exists() && callStarted.value) {
                    endCall(); // CAll ended
                }
            });
        }
    };

    // --- LOGIC: Signaling ---
    const listenForCandidates = () => {
        onValue(dbRef(database, `calls/${props.roomId}/candidates`), async (snapshot) => {
            const data = snapshot.val();
            if (!data) return;
            for (const candidate of Object.values(data)) {
                try {
                    if (peerConnection.value?.remoteDescription) {
                        await peerConnection.value.addIceCandidate(new RTCIceCandidate(candidate));
                    }
                } catch (e) { console.error('Error adding ICE:', e); }
            }
        });
    };

    const restartCall = async () => {
        try {
            const offer = await peerConnection.value.createOffer({ iceRestart: true });
            await peerConnection.value.setLocalDescription(offer);
            await set(dbRef(database, `calls/${props.roomId}/offer`), { sdp: offer.sdp, type: offer.type });
        } catch (e) { console.error('Restart failed:', e); }
    };

    const startCall = async () => {
        await init();

        // Old connection cleaned if needed
        if (peerConnection.value.signalingState === 'closed') {
            peerConnection.value = null;
            await init();
        }

        const offer = await peerConnection.value.createOffer({ iceRestart: true });
        await peerConnection.value.setLocalDescription(offer);

        const offerRef = dbRef(database, `calls/${props.roomId}/offer`);
        await set(offerRef, { sdp: offer.sdp, type: offer.type });

        if (props.caller) {
            await onDisconnect(dbRef(database, `calls/${props.roomId}`)).remove();
        }

        onValue(dbRef(database, `calls/${props.roomId}/answer`), async (snapshot) => {
            const data = snapshot.val();
            if (data && peerConnection.value?.signalingState === 'have-local-offer') {
                await peerConnection.value.setRemoteDescription(new RTCSessionDescription(data));
                callStarted.value = true;
                listenForCandidates();
            }
        });
    };

    const answerCall = async () => {
        await init();

        const offerSnap = await get(dbRef(database, `calls/${props.roomId}/offer`));
        const offerData = offerSnap.val();

        if (!offerData) return console.warn('No offer found');

        if (peerConnection.value.signalingState === 'closed') await init();

        await peerConnection.value.setRemoteDescription(new RTCSessionDescription(offerData));
        const answer = await peerConnection.value.createAnswer();
        await peerConnection.value.setLocalDescription(answer);

        await set(dbRef(database, `calls/${props.roomId}/answer`), { sdp: answer.sdp, type: answer.type });

        callStarted.value = true;
        listenForCandidates();
    };

    const endCall = async () => {
        // Stop tracks
        [localStream.value, screenStream.value].forEach(stream => {
            if (stream) stream.getTracks().forEach(t => t.stop());
        });

        if (peerConnection.value) peerConnection.value.close();

        if (props.caller) {
            const roomRef = dbRef(database, `calls/${props.roomId}`);
            await onDisconnect(roomRef).cancel();
            await set(roomRef, null);
        }

        // Reset state
        localStream.value = null;
        remoteStream.value = null;
        screenStream.value = null;
        peerConnection.value = null;
        callStarted.value = false;
        showJoinDialog.value = false;
        isSharingScreen.value = false;
    };

    // --- LOGIC: Media Controls ---
    const toggleCamera = () => {
        if (!localStream.value) return;
        const track = localStream.value.getVideoTracks()[0];
        if (track) {
            track.enabled = !track.enabled;
            isCameraEnabled.value = track.enabled;
        }
    };

    const toggleMicrophone = () => {
        if (!localStream.value) return;
        const track = localStream.value.getAudioTracks()[0];
        if (track) {
            track.enabled = !track.enabled;
            isMicrophoneEnabled.value = track.enabled;
        }
    };

    const startScreenShare = async () => {
        try {
            screenStream.value = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
            const videoTrack = screenStream.value.getVideoTracks()[0];

            const sender = peerConnection.value.getSenders().find(s => s.track.kind === 'video');
            if (sender) sender.replaceTrack(videoTrack);

            videoTrack.onended = () => stopScreenShare();
            isSharingScreen.value = true;
        } catch (e) {
            console.error('Screen share error:', e);
            isSharingScreen.value = false;
        }
    };

    const stopScreenShare = async () => {
        if (screenStream.value) screenStream.value.getTracks().forEach(t => t.stop());

        // Restore camera
        localStream.value = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        const videoTrack = localStream.value.getVideoTracks()[0];

        const sender = peerConnection.value.getSenders().find(s => s.track.kind === 'video');
        if (sender) sender.replaceTrack(videoTrack);

        isSharingScreen.value = false;
        screenStream.value = null;
    };

    const handleScreenShare = () => {
        isSharingScreen.value ? stopScreenShare() : startScreenShare();
    };

    // Cleanup
    onBeforeUnmount(() => endCall());

    return {
        localStream, remoteStream, screenStream,
        callStarted, roomExists, showJoinDialog,
        isCameraEnabled, isMicrophoneEnabled, isSharingScreen,
        init, startCall, answerCall, endCall,
        toggleCamera, toggleMicrophone, handleScreenShare
    };
}