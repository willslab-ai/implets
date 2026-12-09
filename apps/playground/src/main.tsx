import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Load the Studio's fonts with the first stylesheet, so text never re-measures after it draws.
import './passport-fonts.css'
import '@implets/react/studio.css'
import './playground.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
