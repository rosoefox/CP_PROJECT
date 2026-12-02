import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';

// Security Rules 테스트 공통 설정
//
// 실제 Firebase 프로젝트가 아닌 로컬 에뮬레이터에서 실행합니다.
// 'demo-'로 시작하는 프로젝트 ID는 실제 프로젝트에 연결되지 않는 데모 전용 ID입니다.
// 실행: npm run test:rules (Java 21 이상 필요, CI에서 자동 실행)

export const PROJECT_ID = 'demo-cp-project';

export const ALICE = 'alice';
export const BOB = 'bob';

/** firestore.rules를 그대로 읽어 테스트 환경을 만듭니다. */
export function createRulesEnv() {
  return initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
}

/** 규칙을 끄고 테스트용 초기 데이터를 넣습니다. */
export function seed(env, writer) {
  return env.withSecurityRulesDisabled((context) => writer(context.firestore()));
}

/** 사용자별 Firestore 인스턴스: 로그인한 사용자 / 로그아웃 상태 */
export const as = (env, uid) => env.authenticatedContext(uid).firestore();
export const anonymous = (env) => env.unauthenticatedContext().firestore();
