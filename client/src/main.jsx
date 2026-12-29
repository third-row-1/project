import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { HouseholdProvider } from './context/HouseholdContext';
import { GoogleOAuthProvider } from '@react-oauth/google'
console.log(
  'Google Client ID:',
  import.meta.env.VITE_GOOGLE_CLIENT_ID
);
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID} locale="he">
      <AuthProvider>
        <HouseholdProvider>
          <App />
        </HouseholdProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
)
