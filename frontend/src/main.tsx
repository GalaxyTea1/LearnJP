import { createRoot } from 'react-dom/client';
import App from './app/App';
import ErrorBoundary from './app/components/ErrorBoundary';
import { registerServiceWorker } from './app/services/serviceWorker';
import './styles/index.css';

registerServiceWorker();

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
