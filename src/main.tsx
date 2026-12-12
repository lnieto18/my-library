import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App'
import { BooksProvider } from './lib/store'
import { ThemeProvider } from './lib/theme'

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <BooksProvider>
        <App />
      </BooksProvider>
    </ThemeProvider>
  </StrictMode>,
)
