import React from "react";
import CardView from "./Card/CardView";

function average(values) {
  const nums = values.map(Number).filter((n) => !Number.isNaN(n));
  if (!nums.length) return null;
  return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
}

export default function PlanningPoker({
  myVote,
  onSelect,
  peerVotes,
  peerNames,
  revealed,
  onReveal,
  onReset,
}) {
  const entries = [["you", myVote], ...Object.entries(peerVotes)];
  const votedCount = entries.filter(([, v]) => v != null).length;

  return (
    <div>
      <CardView selectedValue={myVote} disabled={revealed} onSelect={onSelect} />

      <div className="flex gap-4 mt-4">
        <button className="bg-blue text-white px-4 py-2 rounded" onClick={onReveal}>
          Reveal
        </button>
        <button className="bg-black text-blue px-4 py-2 rounded" onClick={onReset}>
          Reset
        </button>
        <span>{votedCount}/{entries.length} voted</span>
      </div>

      <ul className="mt-4 text-left">
        {entries.map(([peerId, vote]) => (
          <li key={peerId}>
            {peerId === "you" ? "You" : peerNames[peerId] || peerId}:{" "}
            {revealed ? vote ?? "—" : vote != null ? "voted" : "waiting..."}
          </li>
        ))}
      </ul>

      {revealed && (
        <p className="font-bold mt-2">
          Average: {average(entries.map(([, v]) => v).filter(Boolean)) ?? "—"}
        </p>
      )}
    </div>
  );
}
