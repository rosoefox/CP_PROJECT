import { describe, expect, it } from 'vitest';
import { THEME_STORAGE_KEY, applyTheme, nextTheme, readSavedTheme, resolveTheme, saveTheme } from './theme';

const memoryStorage = () => {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};

describe('theme', () => {
  it('저장된 선택이 있으면 시스템 설정보다 우선', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('선택이 없거나 이상한 값이면 시스템 설정을 따름', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme('blue', false)).toBe('light');
  });

  it('밝게 ↔ 어둡게 전환', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });

  it('선택을 저장하고 다시 읽음', () => {
    const storage = memoryStorage();
    saveTheme('dark', storage);
    expect(readSavedTheme(storage)).toBe('dark');
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('저장소가 막혀 있어도 오류 없이 넘어감', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readSavedTheme(blocked)).toBeNull();
    expect(() => saveTheme('dark', blocked)).not.toThrow();
  });

  it('html 요소에 data-theme을 검', () => {
    const root = { dataset: {} };
    applyTheme('dark', root);
    expect(root.dataset.theme).toBe('dark');
  });
});
