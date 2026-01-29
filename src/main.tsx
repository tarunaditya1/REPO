import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

function App() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Data Grid</h1>
      <p>Open Storybook to see the DataGrid component.</p>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
