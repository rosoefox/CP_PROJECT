import { defineConfig } from 'vitest/config';

// Security Rules 테스트 전용 설정 (npm run test:rules)
// 에뮬레이터 하나를 모든 테스트 파일이 함께 쓰므로 파일을 차례대로 실행합니다.
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.spec.js'],
    environment: 'node',
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
