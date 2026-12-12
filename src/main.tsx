import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import {installChunkReload} from "./site/chunkReload";

// A page whose code fails to arrive (a deploy while the tab is open) reloads once; see src/site/chunkReload.ts.
installChunkReload();

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);