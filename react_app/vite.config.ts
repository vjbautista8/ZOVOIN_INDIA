import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

const buildPath = process.env.BUILD_PATH || '../creator_app/app'

export default defineConfig({
  base: '/appfiles/v2/0fbaeb3d-4146-4adf-a18f-109ebf03d686/1.0/40cbdbce85aa7134e6c654c12c8e98cca21c01a91691aa2725a4b51c84e4cbde/r2/app/', // Set base URL for assets
  server: {
    port: 5000, // ✅ change dev server port here
    open: '/app/index.html?page=teacher-courses', // Open `/app/index.html` on dev server start
    fs: {
      allow: ['..'], // Allow serving files from parent directories
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: path.resolve(__dirname, buildPath), // Build output directory
    rollupOptions: {
      input: path.resolve(__dirname, 'index.html'), // Ensure `index.html` is served correctly
    },
  },
})


// NOTE:
// in Build change base: https://9553ab5f-3481-4a4b-bbf5-4e62576d38e0.zappsusercontent.com.au/appfiles/v2/9553ab5f-3481-4a4b-bbf5-4e62576d38e0/1.0/5f761f8d90285c7379322a890335e1d91c2f073b916469e0689fc5022b8a5970/r10/app/
// BASE_PATH=/appfiles/v2/9553ab5f-3481-4a4b-bbf5-4e62576d38e0/1.0/5f761f8d90285c7379322a890335e1d91c2f073b916469e0689fc5022b8a5970/r10/app/

