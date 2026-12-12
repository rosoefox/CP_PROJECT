import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ALICE, BOB, anonymous, as, createRulesEnv, seed } from './rulesEnv';

// 앱이 저장하는 것과 같은 형태의 개체 문서
const animal = (ownerId, overrides = {}) => ({
  tagNumber: 'KR-0001',
  name: '순이',
  species: 'dairy',
  sex: 'F',
  birthDate: '2024-03-12',
  ownerId,
  status: 'active',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...overrides,
});

describe('Security Rules: animals', () => {
  let env;

  beforeAll(async () => {
    env = await createRulesEnv();
  });

  afterAll(() => env.cleanup());

  beforeEach(async () => {
    await env.clearFirestore();
    await seed(env, async (db) => {
      await setDoc(doc(db, 'animals', 'alice-cow'), animal(ALICE));
      await setDoc(doc(db, 'animals', 'alice-shipped'), animal(ALICE, { tagNumber: 'KR-0002', status: 'shipped' }));
      await setDoc(doc(db, 'animals', 'bob-pig'), animal(BOB, { tagNumber: 'PG-0001', species: 'pig' }));
    });
  });

  describe('로그아웃 상태', () => {
    it('개체를 조회할 수 없다', async () => {
      await assertFails(getDoc(doc(anonymous(env), 'animals', 'alice-cow')));
    });

    it('개체를 등록할 수 없다', async () => {
      await assertFails(setDoc(doc(anonymous(env), 'animals', 'new'), animal(ALICE)));
    });
  });

  describe('다른 사용자(Bob)가 Alice의 개체에 접근', () => {
    it('조회할 수 없다', async () => {
      await assertFails(getDoc(doc(as(env, BOB), 'animals', 'alice-cow')));
    });

    it('소유자 조건 없이 전체 목록을 조회할 수 없다', async () => {
      await assertFails(getDocs(collection(as(env, BOB), 'animals')));
    });

    it('수정할 수 없다', async () => {
      await assertFails(updateDoc(doc(as(env, BOB), 'animals', 'alice-cow'), { status: 'treatment' }));
    });

    it('삭제할 수 없다', async () => {
      await assertFails(deleteDoc(doc(as(env, BOB), 'animals', 'alice-cow')));
    });

    it('Alice 소유로 개체를 등록할 수 없다', async () => {
      await assertFails(setDoc(doc(as(env, BOB), 'animals', 'fake'), animal(ALICE)));
    });
  });

  describe('본인(Alice)', () => {
    it('자기 개체를 조회하고, 자기 소유 조건으로 목록을 조회할 수 있다', async () => {
      const db = as(env, ALICE);
      await assertSucceeds(getDoc(doc(db, 'animals', 'alice-cow')));
      await assertSucceeds(getDocs(query(collection(db, 'animals'), where('ownerId', '==', ALICE))));
    });

    it('없는 개체 조회는 허용된다 (화면에서 "없는 개체"로 안내)', async () => {
      await assertSucceeds(getDoc(doc(as(env, ALICE), 'animals', 'missing')));
    });

    it('사육 중 상태의 올바른 개체를 등록할 수 있다', async () => {
      await assertSucceeds(setDoc(doc(as(env, ALICE), 'animals', 'new'), animal(ALICE, { tagNumber: 'KR-0003' })));
    });

    it('처음부터 치료 중 상태로는 등록할 수 없다', async () => {
      await assertFails(setDoc(doc(as(env, ALICE), 'animals', 'new'), animal(ALICE, { status: 'treatment' })));
    });

    it('형식이 잘못된 개체는 등록할 수 없다 (축종·성별·개체번호 길이)', async () => {
      const db = as(env, ALICE);
      await assertFails(setDoc(doc(db, 'animals', 'n1'), animal(ALICE, { species: 'dragon' })));
      await assertFails(setDoc(doc(db, 'animals', 'n2'), animal(ALICE, { sex: 'X' })));
      await assertFails(setDoc(doc(db, 'animals', 'n3'), animal(ALICE, { tagNumber: '' })));
      await assertFails(setDoc(doc(db, 'animals', 'n4'), animal(ALICE, { tagNumber: 'X'.repeat(21) })));
    });

    it('허용된 상태로 변경할 수 있다 (사육 중 → 치료 중)', async () => {
      await assertSucceeds(updateDoc(doc(as(env, ALICE), 'animals', 'alice-cow'), { status: 'treatment' }));
    });

    it('이름·축종·성별·출생일을 수정할 수 있다', async () => {
      await assertSucceeds(
        updateDoc(doc(as(env, ALICE), 'animals', 'alice-cow'), {
          name: '복순이',
          species: 'cattle',
          sex: 'M',
          birthDate: '2024-01-05',
          updatedAt: serverTimestamp(),
        }),
      );
    });

    it('수정할 때도 형식 검사를 한다 (없는 축종, 30자 넘는 이름)', async () => {
      const ref = doc(as(env, ALICE), 'animals', 'alice-cow');
      await assertFails(updateDoc(ref, { species: 'dragon' }));
      await assertFails(updateDoc(ref, { name: '가'.repeat(31) }));
    });

    it('설명은 200자까지 저장할 수 있고, 넘으면 거절한다', async () => {
      const ref = doc(as(env, ALICE), 'animals', 'alice-cow');
      await assertSucceeds(updateDoc(ref, { memo: '왼쪽 뒷다리 흰 반점' }));
      await assertSucceeds(updateDoc(ref, { memo: '가'.repeat(200) }));
      await assertFails(updateDoc(ref, { memo: '가'.repeat(201) }));
      await assertFails(updateDoc(ref, { memo: 123 }));
    });

    it('다른 사용자는 정보를 수정할 수 없다', async () => {
      await assertFails(updateDoc(doc(as(env, BOB), 'animals', 'alice-cow'), { name: '내 소' }));
    });

    it('소유자와 개체번호는 바꿀 수 없다', async () => {
      const ref = doc(as(env, ALICE), 'animals', 'alice-cow');
      await assertFails(updateDoc(ref, { ownerId: BOB }));
      await assertFails(updateDoc(ref, { tagNumber: 'KR-9999' }));
    });

    it('출하된 개체는 다시 사육 중으로 돌리거나 수정할 수 없다', async () => {
      const ref = doc(as(env, ALICE), 'animals', 'alice-shipped');
      await assertFails(updateDoc(ref, { status: 'active' }));
      await assertFails(updateDoc(ref, { name: '새 이름' }));
    });

    it('자기 개체를 삭제할 수 있다', async () => {
      await assertSucceeds(deleteDoc(doc(as(env, ALICE), 'animals', 'alice-cow')));
    });
  });
});
