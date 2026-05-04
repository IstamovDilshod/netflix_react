import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import useAuthStore from "./store/authStore";
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
