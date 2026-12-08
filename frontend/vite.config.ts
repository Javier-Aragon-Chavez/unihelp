import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Puerto fijo: el backend solo permite CORS desde FRONTEND_URL
  server: { port: 5173, strictPort: true },
})
