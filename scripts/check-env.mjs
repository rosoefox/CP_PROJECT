// 배포용 빌드 전에 Firebase 설정값이 모두 있는지 확인합니다.
// 사용: npm run check:env   (npm run deploy가 자동으로 먼저 실행)
//
// 값이 빠진 채로 빌드하면 빌드는 성공하지만 배포한 화면에서 로그인·저장이 모두 실패합니다.
// 보안을 위해 값은 출력하지 않고, 빠진 항목의 이름만 알려 줍니다.
import { loadEnv } from 'vite';
import { findMissingEnv, REQUIRED_ENV_KEYS } from './envCheck.js';

const env = { ...loadEnv('production', process.cwd(), 'VITE_'), ...process.env };
const missing = findMissingEnv(env);

if (missing.length > 0) {
  console.error(`✗ Firebase 설정 누락 (${missing.length}개): ${missing.join(', ')}`);
  console.error('  .env 파일에 Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹)의 값을 넣어 주세요. (.env.example 참고)');
  process.exit(1);
}

console.log(`✓ Firebase 설정 ${REQUIRED_ENV_KEYS.length}개 확인 완료`);
