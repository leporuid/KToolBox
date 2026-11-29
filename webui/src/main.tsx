import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { App } from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./lib/i18n";
import "./styles.css";

// Root-level ErrorBoundary: render visible fallback UI on render exceptions rather than white screen
ReactDOM.createRoot(document.getElementById("root")!, {
  // React 19 root-level uncaught error handler
  onUncaughtError: (error, errorInfo) => {
    console.error("[root] uncaught render error", error, errorInfo);
    try {
      navigator.sendBeacon(
        "/api/v1/client-error",
        JSON.stringify({
          type: "root-uncaught",
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack ?? "" : "",
          componentStack: errorInfo?.componentStack ?? "",
          ts: Date.now(),
          href: location.href,
          ua: navigator.userAgent,
        }),
      );
    } catch (err) {
      console.error("Failed to report client error beacon:", err);
    }
  },
}).render(
  <React.StrictMode>
    <ErrorBoundary label="root">
      {/* Keep route changes in sync with sidebar clicks and task creation (#397). */}
      <BrowserRouter useTransitions={false}>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);
