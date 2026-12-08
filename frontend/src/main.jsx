import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import App from './App'
import './index.css'
import { Toaster, toast } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { SyncProvider } from './context/SyncContext'

// Handle ChunkLoadErrors (happens when navigating offline with lazy routes)
window.addEventListener('error', (e) => {
  if (e.message?.includes('chunk') || e.message?.includes('Loading chunk')) {
    console.error('Chunk load error detected (offline navigation).');
    toast.error('Network error: Could not load page. Please check your connection.', { id: 'chunk-error' });
  }
}, true);

window.addEventListener('unhandledrejection', (e) => {
  if (e.reason?.name === 'ChunkLoadError' || e.reason?.message?.includes('chunk')) {
    console.error('Unhandled chunk load error (offline navigation).');
    toast.error('Network error: Connection lost while loading page.', { id: 'chunk-error' });
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <SyncProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <App />
          <Toaster
            position="top-center"
            containerStyle={{ top: 20 }}
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: "'Nunito', sans-serif",
                fontWeight: 700,
                fontSize: 12.5,
                borderRadius: 10,
                background: '#0f2318',
                color: '#fff',
                padding: '10px 16px',
                maxWidth: '90vw',
                boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
              },
              success: { iconTheme: { primary: '#2fb06a', secondary: '#fff' } },
              error: { iconTheme: { primary: '#e63946', secondary: '#fff' } },
            }}
          />
        </BrowserRouter>
      </SyncProvider>
    </AuthProvider>
  </React.StrictMode>
)
