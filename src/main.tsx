import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import {installChunkReload} from "./site/chunkReload";
import {loadRoute} from "./site/pages/lazyPages";

// A page whose code fails to arrive (a deploy while the tab is open) reloads once; see src/site/chunkReload.ts.
installChunkReload();

// The opening page's code first (index.html already asked for it, alongside this script), so it renders with the
// shell instead of a moment after it.
void loadRoute(location.pathname).then(() => {
    ReactDOM.createRoot(document.getElementById("root")!).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
});