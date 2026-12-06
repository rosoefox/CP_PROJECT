// 배포 빌드에 필요한 Firebase 설정값 검사 (값은 출력하지 않고 이름만 다룹니다)

export const REQUIRED_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

// .env.example을 복사만 하고 채우지 않았을 때 남는 값들
const PLACEHOLDER = /^(|your[_-].*|<.*>|xxx+|todo|changeme)$/i;

/**
 * 비어 있거나 예시 값 그대로인 설정 이름을 반환합니다.
 * @param {Record<string, string|undefined>} env
 * @param {string[]} [keys]
 * @returns {string[]} 누락된 키 이름 (없으면 빈 배열)
 */
export function findMissingEnv(env, keys = REQUIRED_ENV_KEYS) {
  return keys.filter((key) => PLACEHOLDER.test((env[key] ?? '').trim()));
}
