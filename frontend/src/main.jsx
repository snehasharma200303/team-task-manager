import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Diagnostic Global Error Catcher for White Screens:
window.addEventListener('error', (event) => {
  const errorBox = document.createElement('div');
  errorBox.style.cssText = "padding:20px; background:#b91c1c; color:white; font-family:monospace; position:absolute; top:0; z-index:9999; width:100%; box-sizing:border-box;";
  errorBox.innerHTML = `<strong>FATAL REACT ERROR:</strong> ${event.error?.message || event.message}<br/><br/>${(event.error?.stack || '').replace(/\n/g, '<br/>')}`;
  document.body.prepend(errorBox);
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
