import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App'
import { useUI } from './lib/ui'

// Register Workbox service worker for offline shell & cached assets
registerSW({
  immediate: true,
  onOfflineReady() {
    useUI.getState().toast('Ready for offline access', 'success')
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
