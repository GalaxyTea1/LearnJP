import { createRoot } from 'react-dom/client';
import App from './app/App';
import ErrorBoundary from './app/components/ErrorBoundary';
import { installErrorReporter } from './app/services/errorReporter';
import { registerServiceWorker } from './app/services/serviceWorker';
import './app/services/installPrompt';
// Three weights of the Latin font: 400 for text, 600 for labels and buttons, 700 for headings.
// font-medium (500) renders with 400 and nothing uses 800.
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import './styles/index.css';

installErrorReporter();
registerServiceWorker();
// The Japanese display font loads after the page has: on a slow phone network its files would
// otherwise share the bandwidth the first paint needs. Until then, and offline, the system's
// Japanese font is used.
const loadJapaneseFont = () => void import('./styles/fonts-jp').catch(() => {});
if (document.readyState === 'complete') setTimeout(loadJapaneseFont, 0);
else window.addEventListener('load', () => setTimeout(loadJapaneseFont, 0), { once: true });

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
