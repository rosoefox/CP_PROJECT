import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { ALICE, BOB, anonymous, as, createRulesEnv, seed } from './rulesEnv';

const animal = (ownerId, status = 'active') => ({
  tagNumber: 'KR-0001',
  name: '',
  species: 'cattle',
  sex: 'F',
  birthDate: '2024-03-12',
  ownerId,
  status,
});

// 앱이 저장하는 것과 같은 형태의 건강 기록 (문서 ID = 개체ID_날짜)
const record = (ownerId, animalId, date = '2026-11-20', overrides = {}) => ({
  ownerId,
  animalId,
  date,
  temperature: 38.6,
  feedKg: 12.5,
  weightKg: null,
  note: '',
  createdAt: serverTimestamp(),
  ...overrides,
});

describe('Security Rules: healthRecords', () => {
  let env;

  beforeAll(async () => {
    env = await createRulesEnv();
  });

  afterAll(() => env.cleanup());

  beforeEach(async () => {
    await env.clearFirestore();
    await seed(env, async (db) => {
      await setDoc(doc(db, 'animals', 'cow'), animal(ALICE));
      await setDoc(doc(db, 'animals', 'shipped'), animal(ALICE, 'shipped'));
      await setDoc(doc(db, 'healthRecords', 'cow_2026-11-20'), record(ALICE, 'cow'));
      await setDoc(doc(db, 'healthRecords', 'shipped_2026-11-20'), record(ALICE, 'shipped'));
    });
  });

  describe('로그아웃 상태', () => {
    it('기록을 조회하거나 등록할 수 없다', async () => {
      const db = anonymous(env);
      await assertFails(getDoc(doc(db, 'healthRecords', 'cow_2026-11-20')));
      await assertFails(setDoc(doc(db, 'healthRecords', 'cow_2026-11-21'), record(ALICE, 'cow', '2026-11-21')));
    });
  });

  describe('다른 사용자(Bob)가 Alice의 기록에 접근', () => {
    it('조회할 수 없다', async () => {
      await assertFails(getDoc(doc(as(env, BOB), 'healthRecords', 'cow_2026-11-20')));
    });

    it('Alice의 개체에 기록을 추가할 수 없다', async () => {
      await assertFails(
        setDoc(doc(as(env, BOB), 'healthRecords', 'cow_2026-11-21'), record(BOB, 'cow', '2026-11-21')),
      );
    });

    it('삭제할 수 없다', async () => {
      await assertFails(deleteDoc(doc(as(env, BOB), 'healthRecords', 'cow_2026-11-20')));
    });
  });

  describe('본인(Alice)', () => {
    it('자기 기록을 조회할 수 있다', async () => {
      await assertSucceeds(getDoc(doc(as(env, ALICE), 'healthRecords', 'cow_2026-11-20')));
    });

    it('사육 중인 개체에 기록을 추가할 수 있다', async () => {
      await assertSucceeds(
        setDoc(doc(as(env, ALICE), 'healthRecords', 'cow_2026-11-21'), record(ALICE, 'cow', '2026-11-21')),
      );
    });

    it('문서 ID가 개체ID_날짜와 다르면 추가할 수 없다', async () => {
      await assertFails(
        setDoc(doc(as(env, ALICE), 'healthRecords', 'cow_2026-01-01'), record(ALICE, 'cow', '2026-11-21')),
      );
    });

    it('출하된 개체에는 기록을 추가할 수 없다', async () => {
      await assertFails(
        setDoc(
          doc(as(env, ALICE), 'healthRecords', 'shipped_2026-11-21'),
          record(ALICE, 'shipped', '2026-11-21'),
        ),
      );
    });

    it('측정값이 숫자가 아니면 추가할 수 없다', async () => {
      await assertFails(
        setDoc(
          doc(as(env, ALICE), 'healthRecords', 'cow_2026-11-21'),
          record(ALICE, 'cow', '2026-11-21', { temperature: '38.5' }),
        ),
      );
    });

    it('기록은 수정할 수 없다 (삭제 후 다시 등록)', async () => {
      await assertFails(updateDoc(doc(as(env, ALICE), 'healthRecords', 'cow_2026-11-20'), { temperature: 40 }));
    });

    it('사육 중인 개체의 기록은 삭제할 수 있다', async () => {
      await assertSucceeds(deleteDoc(doc(as(env, ALICE), 'healthRecords', 'cow_2026-11-20')));
    });

    it('출하된 개체의 기록은 따로 삭제할 수 없다', async () => {
      await assertFails(deleteDoc(doc(as(env, ALICE), 'healthRecords', 'shipped_2026-11-20')));
    });

    it('출하된 개체를 삭제할 때는 같은 일괄 작업 안에서 기록도 함께 삭제할 수 있다', async () => {
      const db = as(env, ALICE);
      const batch = writeBatch(db);
      batch.delete(doc(db, 'animals', 'shipped'));
      batch.delete(doc(db, 'healthRecords', 'shipped_2026-11-20'));
      await assertSucceeds(batch.commit());
    });
  });
});
