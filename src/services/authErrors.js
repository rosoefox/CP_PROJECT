// Firebase Auth 에러 코드를 사용자에게 보여줄 한국어 메시지로 변환합니다.
// Firebase SDK에 의존하지 않는 순수 함수라 단위 테스트로 검증합니다.
const MESSAGES = {
  'auth/invalid-email': '이메일 형식이 올바르지 않습니다.',
  'auth/missing-password': '비밀번호를 입력해주세요.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
  'auth/email-already-in-use': '이미 가입된 이메일입니다.',
  'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/user-not-found': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/wrong-password': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/too-many-requests': '시도 횟수가 너무 많습니다. 잠시 후 다시 시도해주세요.',
  'auth/network-request-failed': '네트워크 연결을 확인해주세요.',
  // 배포한 주소가 Firebase 콘솔의 '승인된 도메인'에 없을 때 (README의 JCloud 배포 4단계)
  'auth/unauthorized-domain': '이 주소에서는 로그인할 수 없습니다. 관리자에게 승인된 도메인 등록을 요청해주세요.',
  // .env 설정값이 비었거나 잘못된 채로 빌드했을 때
  'auth/invalid-api-key': '서비스 설정에 문제가 있어 로그인할 수 없습니다. 관리자에게 문의해주세요.',
};

export const DEFAULT_AUTH_ERROR = '로그인 처리 중 오류가 발생했습니다.';

export function toAuthErrorMessage(error) {
  const code = typeof error === 'string' ? error : error?.code;
  return MESSAGES[code] ?? DEFAULT_AUTH_ERROR;
}
