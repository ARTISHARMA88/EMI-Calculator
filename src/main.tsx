import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { EmiCalculator } from './components/EmiCalculator';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EmiCalculator />
  </StrictMode>,
);
