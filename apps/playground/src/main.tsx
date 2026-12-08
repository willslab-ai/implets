import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@implets/react/studio.css'
import './playground.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
