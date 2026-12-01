import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { normalizePath } from './routes.js'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <App path={normalizePath(window.location.pathname)} />
  </StrictMode>
)

// Production pages arrive pre-rendered (scripts/prerender.mjs), so React only
// attaches to the existing HTML. The dev server serves an empty root instead.
if (container.firstElementChild) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
