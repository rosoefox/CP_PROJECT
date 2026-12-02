import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Security Rules 테스트는 에뮬레이터가 필요하므로 npm run test:rules로 따로 실행합니다.
    exclude: [...configDefaults.exclude, 'tests/rules/**'],
  },
})
