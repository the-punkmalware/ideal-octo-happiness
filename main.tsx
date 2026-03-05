import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const mountApp = () => {
const el = document.getElementById('root');
if (el) {
ReactDOM.createRoot(el).render(
<React.StrictMode>

</React.StrictMode>
);
} else {
console.error("Critical Error: Root element not found.");
}
};

// Ensure the DOM is fully loaded before mounting
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', mountApp);
} else {
mountApp();
}

