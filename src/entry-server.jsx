/* eslint-disable react/only-export-components -- server entry, never hot-reloaded */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

export { routes } from "./routes.js";
export { personal, SITE_URL } from "./data/content.js";

export function render(path) {
  return renderToString(
    <StrictMode>
      <App path={path} />
    </StrictMode>
  );
}
