import { useRemoteAudio, useRemoteVideo } from "@huddle01/react/hooks";
import React, { useEffect, useRef } from "react";

const PeerVideoAudioElem = ({ peerId, label }) => {
  const videoRef = useRef(null);
  const audioRef = useRef(null);

  const { stream: videoStream } = useRemoteVideo({ peerId });
  const { stream: audioStream } = useRemoteAudio({ peerId });

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = videoStream ?? null;
  }, [videoStream]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.srcObject = audioStream ?? null;
  }, [audioStream]);

  return (
    <div style={{ width: "50%" }}>
      <video ref={videoRef} autoPlay playsInline style={{ width: "100%" }} />
      <audio ref={audioRef} autoPlay playsInline controls={false}></audio>
      <p>{label}</p>
    </div>
  );
};

export default React.memo(PeerVideoAudioElem);
