// Tiny token-minting server. This exists because Huddle01 rooms and peer
// access tokens both require the project's API key, and that key must never
// reach the browser (anyone with it could mint tokens for your rooms). The
// frontend only ever talks to this server; this server is the only thing
// that talks to Huddle01 with the real key.
//
// Run with: npm run server   (reads HUDDLE01_API_KEY from server/.env)
import "dotenv/config";
import express from "express";
import cors from "cors";
import { AccessToken, Role } from "@huddle01/server-sdk/auth";

const API_KEY = process.env.HUDDLE01_API_KEY;
if (!API_KEY) {
  console.error(
    "HUDDLE01_API_KEY is not set. Copy server/.env.example to server/.env " +
      "and fill in a key from your Huddle01 dashboard (https://app.huddle01.com)."
  );
  process.exit(1);
}

const PORT = process.env.PORT || 8787;

const app = express();
app.use(cors());
app.use(express.json());

// Creates a new Huddle01 room and returns its id.
app.post("/api/rooms", async (_req, res) => {
  try {
    const r = await fetch("https://api.huddle01.com/api/v2/sdk/rooms/create-room", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": API_KEY },
      body: JSON.stringify({ roomLocked: false, metadata: { app: "pokoplan" } }),
    });
    const body = await r.json();
    if (!r.ok || !body?.data?.roomId) {
      return res.status(502).json({ error: "Huddle01 room creation failed", detail: body });
    }
    res.json({ roomId: body.data.roomId });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// Mints a peer access token for an existing room. Every peer gets full
// data-channel permissions (canSendData/canRecvData) since voting sync rides
// on Huddle01's data-message channel, not a separate backend.
app.post("/api/tokens", async (req, res) => {
  const { roomId, displayName } = req.body || {};
  if (!roomId) return res.status(400).json({ error: "roomId is required" });
  try {
    const token = await new AccessToken({
      apiKey: API_KEY,
      roomId,
      role: Role.GUEST,
      permissions: {
        admin: false,
        canConsume: true,
        canProduce: true,
        canProduceSources: { cam: true, mic: true, screen: false },
        canRecvData: true,
        canSendData: true,
        canUpdateMetadata: false,
      },
      options: { metadata: { displayName: displayName || "Guest" } },
    }).toJwt();
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`pokoplan token server listening on http://localhost:${PORT}`);
});
