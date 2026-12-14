import Landing from "./screens/Landing";
import Main from "./screens/Main/Main";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HuddleProvider } from "@huddle01/react";
import { huddleClient } from "./huddleClient";

export default function App() {
  return (
    <HuddleProvider client={huddleClient}>
      <div>
        <BrowserRouter>
          <Routes>
            <Route exact path="/" element={<Landing />} />
            <Route exact path="/pokoplan" element={<Main />} />
          </Routes>
        </BrowserRouter>
      </div>
    </HuddleProvider>
  );
}
