import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // This tells Vite to automatically search for these file types
    extensions: ['.js', '.jsx', '.json']
  }
})