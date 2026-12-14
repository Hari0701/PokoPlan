// Talks to server/index.js — the only thing allowed to hold the real
// Huddle01 API key. The browser never sees it.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8787";

async function post(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || `${path} failed (${res.status})`);
  return data;
}

export function createRoom() {
  return post("/api/rooms", {}); // -> { roomId }
}

export function mintToken(roomId, displayName) {
  return post("/api/tokens", { roomId, displayName }); // -> { token }
}
