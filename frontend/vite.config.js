import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // يسمح بفتح الموقع من نفس الجهاز أو الشبكة
    open: true, // يفتح المتصفح تلقائياً عند التشغيل
  },
})
