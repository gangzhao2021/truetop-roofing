import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App.tsx'
import type { Language } from './app/content.ts'
import './styles/index.css'

const language: Language = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App language={language} />
  </StrictMode>,
)
