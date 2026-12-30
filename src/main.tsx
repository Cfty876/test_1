import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './styles/base/index.css';
import './styles/base/mobile.css';
import './styles/base/experience.css';
import './styles/forms/participation.css';
import './styles/base/typography.css';
import './styles/workspace/admin.css';
import './styles/workspace/member.css';
import './styles/forms/forms-feedback.css';
import { MobileAppProvider } from './components/InstallApp.tsx';
import { registerServiceWorker } from './utils/registerServiceWorker.ts';
import { SiteAccessGate } from './components/SiteAccessGate.tsx';
import './styles/workspace/council-workspace.css';
import './styles/system/maintenance.css';
import './styles/public/journey.css';
import './styles/public/directions.css';
import './styles/public/city.css';
import './styles/public/landing.css';
import './styles/forms/login.css';
import './styles/forms/applications.css';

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
