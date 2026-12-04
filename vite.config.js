import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


export default defineConfig({
  plugins: [react()],
  server: {
    open: true, // Auto-open browser on server start
    host: '0.0.0.0',
    port: 5173
  }
})
