import '@fontsource-variable/big-shoulders/opsz.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';

const root = document.getElementById('root');
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
