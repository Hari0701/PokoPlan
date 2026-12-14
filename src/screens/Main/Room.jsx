import React, { useCallback, useEffect, useState } from "react";
import { useRoom, useDataMessage } from "@huddle01/react/hooks";
import Navbar from "../../components/Navbar";
import PlanningPoker from "./PlanningPoker";
import VideoPanel from "./VideoPanel";

// All cross-peer state (votes, the story line, reveal/reset) rides on
// Huddle01's data-message channel as small JSON payloads under the "poker"
// label — there's no separate backend for this, voting sync IS the data
// channel. See README.md's "How voting sync works" for the message shapes.
export default function Room({ roomId, token, peerName, initialStory }) {
  const [myVote, setMyVote] = useState(null);
  const [peerVotes, setPeerVotes] = useState({});
  const [peerNames, setPeerNames] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [story, setStory] = useState(initialStory || "");
  const [joinError, setJoinError] = useState(null);

  const { sendData } = useDataMessage({
    onMessage: (payload, from) => {
      const msg = JSON.parse(payload);
      switch (msg.type) {
        case "vote":
          setPeerVotes((prev) => ({ ...prev, [from]: msg.value }));
          break;
        case "reveal":
          setRevealed(true);
          break;
        case "reset":
          setMyVote(null);
          setPeerVotes({});
          setRevealed(false);
          break;
        case "story":
          setStory(msg.text);
          break;
        case "hello":
          setPeerNames((prev) => ({ ...prev, [from]: msg.displayName }));
          break;
        case "state":
          // Sent only to a peer that just joined, so it starts in sync.
          setPeerNames((prev) => ({ ...prev, [from]: msg.displayName }));
          setPeerVotes((prev) => ({ ...prev, [from]: msg.vote }));
          if (msg.story) setStory(msg.story);
          if (msg.revealed) setRevealed(true);
          break;
        default:
          break;
      }
    },
  });

  const { joinRoom } = useRoom({
    onJoin: () => {
      sendData({ to: "*", label: "poker", payload: JSON.stringify({ type: "hello", displayName: peerName }) });
      if (initialStory) {
        sendData({ to: "*", label: "poker", payload: JSON.stringify({ type: "story", text: initialStory }) });
      }
    },
    onPeerJoin: ({ peer }) => {
      sendData({
        to: [peer.peerId],
        label: "poker",
        payload: JSON.stringify({ type: "state", displayName: peerName, vote: myVote, story, revealed }),
      });
    },
    onPeerLeft: ({ peerId }) => {
      setPeerVotes((prev) => {
        const next = { ...prev };
        delete next[peerId];
        return next;
      });
      setPeerNames((prev) => {
        const next = { ...prev };
        delete next[peerId];
        return next;
      });
    },
    onFailed: ({ message }) => setJoinError(message),
  });

  useEffect(() => {
    if (roomId && token) joinRoom({ roomId, token });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, token]);

  const broadcast = useCallback(
    (msg) => sendData({ to: "*", label: "poker", payload: JSON.stringify(msg) }),
    [sendData]
  );

  const handleSelect = (value) => {
    setMyVote(value);
    broadcast({ type: "vote", value });
  };
  const handleReveal = () => {
    setRevealed(true);
    broadcast({ type: "reveal" });
  };
  const handleReset = () => {
    setMyVote(null);
    setPeerVotes({});
    setRevealed(false);
    broadcast({ type: "reset" });
  };

  if (joinError) {
    return <p className="text-red p-10">Could not join the room: {joinError}</p>;
  }

  return (
    <div>
      <Navbar />
      <div className="p-10 m-0">
        <h2 className="font-bold text-lg">Story Line: {story}</h2>
        <div className="grid bg-white grid-cols-2">
          <PlanningPoker
            myVote={myVote}
            onSelect={handleSelect}
            peerVotes={peerVotes}
            peerNames={peerNames}
            revealed={revealed}
            onReveal={handleReveal}
            onReset={handleReset}
          />
          <VideoPanel roomId={roomId} peerNames={peerNames} />
        </div>
      </div>
    </div>
  );
}
