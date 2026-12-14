import "../styles.css";
import { useNavigate } from "react-router-dom";
import React, { useState } from "react";
import { createRoom } from "../api";

export default function Landing() {
  const [roomIdInput, setRoomIdInput] = useState("");
  const [pendingRoomId, setPendingRoomId] = useState(null); // set once a room id is known
  const [peerName, setPeerName] = useState("");
  const [step, setStep] = useState("choose"); // "choose" | "name"
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleCreateRoom = async () => {
    setCreating(true);
    setError(null);
    try {
      const { roomId } = await createRoom();
      setPendingRoomId(roomId);
      setStep("name");
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleJoinRoom = () => {
    setPendingRoomId(roomIdInput.trim());
    setStep("name");
  };

  const handleEnterRoom = () => {
    navigate("/pokoplan", { state: { roomId: pendingRoomId, peerName } });
  };

  return (
    <div className="h-screen">
      <nav className="bg-black mt-0 h-80 fixed z-10 top-0 inset-x-0">
        <h1 className="text-blue text-7xl font-extrabold mt-20">POKOPLAN</h1>
        <div className="arrow bounce"></div>
      </nav>

      {step === "name" ? (
        <div className="flex items-center p-4 justify-center">
          <div className="bg-grey shadow-md rounded px-8 pt-6 pb-8 mb-4 mt-80 w-80 relative rounded-lg shadow">
            <div className="mb-4">
              <h2 className="text-black font-bold text-lg">Enter Your Name:</h2>
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                id="peerName"
                type="text"
                value={peerName}
                onChange={(e) => setPeerName(e.target.value)}
              />
              <button
                className="bg-blue w-40 mt-4 text-white disabled:opacity-50"
                onClick={handleEnterRoom}
                disabled={!peerName.trim()}
              >
                submit
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center p-4 justify-center">
          <div className="bg-grey shadow-md rounded px-8 pt-6 pb-8 mb-4 relative mt-80 w-80 rounded-lg shadow">
            <div className="mb-4">
              <button
                className="bg-black w-full text-blue disabled:opacity-50"
                onClick={handleCreateRoom}
                disabled={creating}
              >
                {creating ? "Creating room..." : "Create Room"}
              </button>

              <h2 className="text-black">or</h2>
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                id="roomId"
                type="text"
                value={roomIdInput}
                onChange={(e) => setRoomIdInput(e.target.value)}
                placeholder="Enter Room Id"
              />
              <button
                className="bg-blue w-40 mt-4 text-white disabled:opacity-50"
                onClick={handleJoinRoom}
                disabled={!roomIdInput.trim()}
              >
                submit
              </button>
              {error && <p className="text-red mt-2">{error}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
