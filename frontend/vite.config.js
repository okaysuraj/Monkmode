import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Web app is a standalone marketing landing page; the mobile app connects to the API.
export default defineConfig({
  plugins: [react()],
});
