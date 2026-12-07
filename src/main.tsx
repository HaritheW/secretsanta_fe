import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

if (document.fonts?.load) {
  void document.fonts.load('400 1.5rem Caveat')
  void document.fonts.load('italic 400 1.5rem Caveat')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
