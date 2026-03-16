import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";

// A simplified WebRTC/Voice hook wrapper
export function useVoice(socket: Socket | null, roomId: string | undefined, userId: string | undefined) {
  const [isMuted, setIsMuted] = useState(false);
  const [speakingUsers, setSpeakingUsers] = useState<Set<string>>(new Set());
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // In a real WebRTC app, we'd establish RTCPeerConnections here.
  // For the generated frontend, we simulate the hook interface 
  // and local audio visualization to provide the expected UI interactions.

  useEffect(() => {
    if (!socket || !roomId || !userId) return;

    const initAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = stream;
        
        // Setup local volume monitoring to show self speaking indicator
        audioContextRef.current = new AudioContext();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        const analyzer = audioContextRef.current.createAnalyser();
        analyzer.fftSize = 256;
        source.connect(analyzer);
        const dataArray = new Uint8Array(analyzer.frequencyBinCount);

        const checkVolume = () => {
          if (!localStreamRef.current?.getAudioTracks()[0].enabled) return;
          analyzer.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          
          if (average > 20) {
            setSpeakingUsers(prev => {
              const next = new Set(prev);
              next.add(userId);
              return next;
            });
          } else {
            setSpeakingUsers(prev => {
              const next = new Set(prev);
              next.delete(userId);
              return next;
            });
          }
          requestAnimationFrame(checkVolume);
        };
        checkVolume();

        // Inform others we joined voice
        socket.emit("voice:join", { roomId });
      } catch (err) {
        console.error("Failed to access microphone", err);
      }
    };

    initAudio();

    // Mock receiving speaking events from others
    const onUserSpeaking = ({ userId: speakingId, isSpeaking }: { userId: string, isSpeaking: boolean }) => {
      setSpeakingUsers(prev => {
        const next = new Set(prev);
        if (isSpeaking) next.add(speakingId);
        else next.delete(speakingId);
        return next;
      });
    };

    socket.on("voice:speaking", onUserSpeaking);

    return () => {
      socket.off("voice:speaking", onUserSpeaking);
      localStreamRef.current?.getTracks().forEach(t => t.stop());
      audioContextRef.current?.close();
      socket.emit("voice:leave", { roomId });
    };
  }, [socket, roomId, userId]);

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
        if (!audioTrack.enabled) {
          setSpeakingUsers(prev => {
            const next = new Set(prev);
            if (userId) next.delete(userId);
            return next;
          });
        }
      }
    }
  };

  return { isMuted, toggleMute, speakingUsers };
}
