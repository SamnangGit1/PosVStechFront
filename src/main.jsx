import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import AppUpdater from './components/AppUpdater';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <AppUpdater>
          <App />
        </AppUpdater>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>
);
