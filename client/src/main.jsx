import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { AppContextProvider } from './context/AppContext.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <AppContextProvider>
    <App />
  </AppContextProvider>
  </BrowserRouter>,
)

// BrowserRouter:-It enables client-side routing (navigation without reloading the page).

// What is AppContextProvider?

// This is your custom global state provider using React Context API
// What it does:
// Shares data across components (no prop drilling)
// Stores things like:
// user data
// auth state
// theme
// tokens, etc.