import { HuddleClient } from "@huddle01/react";

const projectId = import.meta.env.VITE_HUDDLE_PROJECT_ID;
if (!projectId) {
  console.warn(
    "VITE_HUDDLE_PROJECT_ID is not set (see .env.example). Joining a room will fail until it is."
  );
}

// One client for the whole app — this is what <HuddleProvider> in App.jsx wraps everything with.
export const huddleClient = new HuddleClient({ projectId });
