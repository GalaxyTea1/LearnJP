import { createRoot } from 'react-dom/client';
import App from './app/App';
import ErrorBoundary from './app/components/ErrorBoundary';
import { registerServiceWorker } from './app/services/serviceWorker';
import './app/services/installPrompt';
// Three weights of the Latin font: 400 for text, 600 for labels and buttons, 700 for headings.
// font-medium (500) renders with 400 and nothing uses 800.
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import './styles/index.css';

registerServiceWorker();
// The Japanese font rules are large, so they load beside the app instead of blocking the first
// paint. Offline or on a failed load the system's Japanese font is used.
void import('./styles/fonts-jp').catch(() => {});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
