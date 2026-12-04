
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Auth from './auth.jsx'
import { AuthProvider, useAuth } from './AuthContext.jsx'
// Registro do Service Worker do Conecta60+
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then((registration) => {
        console.log('Service Worker registrado:', registration.scope);
      })
      .catch((error) => {
        console.error('Erro ao registrar Service Worker:', error);
      });
  });
}
function ControleAcesso() {
  const { usuario, carregando } = useAuth()

  if (carregando) {
    return <p>Carregando...</p>
  }

  if (!usuario) {
    return <Auth />
  }

  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <ControleAcesso />
    </AuthProvider>
  </StrictMode>,
)
