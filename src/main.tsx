import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './mobile.css';
import './experience.css';
import './participation.css';
import './typography.css';
import './admin.css';
import './member.css';
import './forms-feedback.css';
import { MobileAppProvider } from './components/InstallApp.tsx';
import { registerServiceWorker } from './utils/registerServiceWorker.ts';
import { SiteAccessGate } from './components/SiteAccessGate.tsx';
import './council-workspace.css';
import './maintenance.css';
import './journey.css';
import './directions.css';
import './city.css';
import './landing.css';
import './login.css';

// A native dialog may mark its first button as focus-visible even after a tap.
// Track actual input rather than screen width so a phone keyboard still works.
const inputEvents = new AbortController();
const options = { capture: true, signal: inputEvents.signal };
document.addEventListener('pointerdown', () => {
  document.documentElement.setAttribute('data-pointer-input', '');
}, options);
document.addEventListener('keydown', () => {
  document.documentElement.removeAttribute('data-pointer-input');
}, options);
if (import.meta.hot) import.meta.hot.dispose(() => inputEvents.abort());

createRoot(document.getElementById('root')!).render(<SiteAccessGate><MobileAppProvider><App /></MobileAppProvider></SiteAccessGate>);
registerServiceWorker();
