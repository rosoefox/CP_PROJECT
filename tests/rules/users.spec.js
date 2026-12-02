import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ALICE, BOB, anonymous, as, createRulesEnv, seed } from './rulesEnv';

// users/{uid}: 본인만 읽기·쓰기
describe('Security Rules: users', () => {
  let env;

  beforeAll(async () => {
    env = await createRulesEnv();
  });

  afterAll(() => env.cleanup());

  beforeEach(async () => {
    await env.clearFirestore();
    await seed(env, (db) => setDoc(doc(db, 'users', ALICE), { uid: ALICE, email: 'alice@example.com' }));
  });

  it('본인 프로필은 읽고 쓸 수 있다', async () => {
    const db = as(env, ALICE);
    await assertSucceeds(getDoc(doc(db, 'users', ALICE)));
    await assertSucceeds(setDoc(doc(db, 'users', ALICE), { uid: ALICE, displayName: '행복농장' }));
  });

  it('로그아웃 상태에서는 읽을 수 없다', async () => {
    await assertFails(getDoc(doc(anonymous(env), 'users', ALICE)));
  });

  it('다른 사용자의 프로필은 읽거나 덮어쓸 수 없다', async () => {
    const db = as(env, BOB);
    await assertFails(getDoc(doc(db, 'users', ALICE)));
    await assertFails(setDoc(doc(db, 'users', ALICE), { uid: BOB }));
  });

  it('규칙에 없는 컬렉션은 본인도 접근할 수 없다', async () => {
    await assertFails(getDoc(doc(as(env, ALICE), 'secrets', 'anything')));
  });
});
