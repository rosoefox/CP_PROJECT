import { describe, expect, it } from 'vitest';
import { findMissingEnv, REQUIRED_ENV_KEYS } from './envCheck';

const complete = Object.fromEntries(REQUIRED_ENV_KEYS.map((key) => [key, `value-of-${key}`]));

describe('findMissingEnv', () => {
  it('모든 값이 있으면 빈 배열', () => {
    expect(findMissingEnv(complete)).toEqual([]);
  });

  it('없거나 비어 있거나 공백뿐인 값을 찾음', () => {
    const env = { ...complete, VITE_FIREBASE_API_KEY: undefined, VITE_FIREBASE_APP_ID: '', VITE_FIREBASE_PROJECT_ID: '  ' };
    expect(findMissingEnv(env)).toEqual(['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID']);
  });

  it('.env.example에서 복사만 한 예시 값도 누락으로 봄', () => {
    const env = { ...complete, VITE_FIREBASE_API_KEY: 'YOUR_API_KEY', VITE_FIREBASE_AUTH_DOMAIN: '<auth-domain>' };
    expect(findMissingEnv(env)).toEqual(['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN']);
  });

  it('검사할 키 목록을 바꿀 수 있음', () => {
    expect(findMissingEnv({ A: 'ok' }, ['A', 'B'])).toEqual(['B']);
  });
});
