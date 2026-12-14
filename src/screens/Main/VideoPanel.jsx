import { useEffect, useRef } from "react";
import { useLocalAudio, useLocalVideo, usePeerIds } from "@huddle01/react/hooks";
import PeerVideoAudioElem from "../../components/PeerVideoAudioElem";

export default function VideoPanel({ roomId, peerNames }) {
  const { stream: localStream, enableVideo, isVideoOn } = useLocalVideo();
  const { enableAudio, isAudioOn } = useLocalAudio();
  const { peerIds } = usePeerIds();
  const videoRef = useRef(null);

  useEffect(() => {
    enableVideo();
    enableAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = localStream ?? null;
  }, [localStream]);

  return (
    <div className="flex-auto block w-80 h-auto p-6 ml-20 border-gray rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
      <h2>Room Id: {roomId}</h2>
      {isVideoOn && (
        <video
          style={{ width: "100px", height: "100px", borderRadius: "50%" }}
          ref={videoRef}
          autoPlay
          muted
        />
      )}
      {!isAudioOn && <p className="text-red">Mic is off</p>}

      <div className="peers-grid">
        {peerIds.map((peerId) => (
          <PeerVideoAudioElem key={peerId} peerId={peerId} label={peerNames[peerId]} />
        ))}
      </div>
    </div>
  );
}
