import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {initTheme} from './lib/theme';
import {applyFontScale} from './lib/fontScale';
import './index.css';

initTheme();
applyFontScale();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
