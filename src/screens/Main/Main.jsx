import React, { useEffect, useState } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { mintToken } from "../../api";
import Room from "./Room";

export default function Main() {
  const location = useLocation();
  const { roomId, peerName } = location.state || {};

  const [story, setStory] = useState("");
  const [screen, setScreen] = useState("story"); // "story" | "room"
  const [token, setToken] = useState(null);
  const [tokenError, setTokenError] = useState(null);

  // Mint the join token as soon as we know the room — before this, the old
  // code reached into location.state.roomId directly during render, which
  // threw whenever someone landed here without state (e.g. a refresh).
  useEffect(() => {
    if (!roomId) return;
    let cancelled = false;
    mintToken(roomId, peerName).then(
      ({ token }) => !cancelled && setToken(token),
      (err) => !cancelled && setTokenError(err.message)
    );
    return () => {
      cancelled = true;
    };
  }, [roomId, peerName]);

  if (!roomId || !peerName) {
    return <Navigate to="/" replace />;
  }

  if (screen !== "room") {
    return (
      <div className="h-screen">
        <div className="flex items-center p-4 justify-center">
          <div className="bg-grey shadow-md rounded px-8 pt-6 pb-8 mb-4 relative w-80 rounded-lg shadow">
            <div className="mb-4">
              <h2 className="text-black font-bold text-lg">Enter the StoryLine:</h2>
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                id="story"
                type="text"
                value={story}
                onChange={(e) => setStory(e.target.value)}
              />
              <button
                className="bg-blue w-40 mt-4 text-white disabled:opacity-50"
                onClick={() => setScreen("room")}
                disabled={!token}
              >
                {token ? "submit" : "connecting..."}
              </button>
              {tokenError && <p className="text-red mt-2">{tokenError}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Room roomId={roomId} token={token} peerName={peerName} initialStory={story} />
  );
}
