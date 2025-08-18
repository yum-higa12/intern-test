import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backTarget = process.env.BACKEND_URL || 'http://localhost:3000';
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server:{
    host:true,//accept request not only from localhost
    port:5173,//its automatically on port 5173, just declare explicitly
    strictPort:true,//when above port is taken, request fails
    proxy:{
      '/api':{
        target:backTarget,
        changeOrigin:true,
      }
    }

  }
})
