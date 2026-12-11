import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // CodeSandbox serves the preview from its own domains
    allowedHosts: ['.csb.app', '.codesandbox.io'],
  },
  test: {
    environment: 'node',
  },
});
