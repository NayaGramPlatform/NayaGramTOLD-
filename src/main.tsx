import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { I18nProvider } from './context/I18nContext';
import { FirebaseProvider } from './context/FirebaseContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <I18nProvider>
        <FirebaseProvider>
          <App />
        </FirebaseProvider>
      </I18nProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
