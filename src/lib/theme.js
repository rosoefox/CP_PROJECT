// 화면 테마(밝게/어둡게) 정하기
// - 사용자가 헤더의 ☀️/🌙 버튼으로 고르면 그 값을 기억합니다. (localStorage)
// - 고른 적이 없으면 운영체제 설정(prefers-color-scheme)을 따릅니다.
// - 정해진 테마는 <html data-theme="dark|light">로 걸고, CSS는 이 속성만 보고 색을 바꿉니다.
// index.html의 인라인 스크립트도 같은 규칙으로 첫 화면을 그리기 전에 테마를 정합니다(깜빡임 방지).

export const THEME_STORAGE_KEY = 'cp-theme';
export const THEMES = ['light', 'dark'];

/** 저장된 값이 올바르면 그 값을, 아니면 시스템 설정을 따릅니다. */
export function resolveTheme(saved, systemPrefersDark) {
  if (THEMES.includes(saved)) return saved;
  return systemPrefersDark ? 'dark' : 'light';
}

export function nextTheme(theme) {
  return theme === 'dark' ? 'light' : 'dark';
}

// 사생활 보호 모드 등에서 localStorage가 막혀 있어도 앱이 멈추지 않게 합니다.
export function readSavedTheme(storage = globalThis.localStorage) {
  try {
    return storage?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

export function saveTheme(theme, storage = globalThis.localStorage) {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 저장하지 못해도 이번 화면에서는 바뀐 테마가 적용됩니다.
  }
}

export function systemPrefersDark() {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches === true;
}

export function applyTheme(theme, root = globalThis.document?.documentElement) {
  if (root) root.dataset.theme = theme;
}
