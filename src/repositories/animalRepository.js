import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { currentUidOrEmpty, requireUid } from './currentUser';
import { withCache } from './withCache';
import { runDataTask } from './dataErrors';
import { toAnimal } from './firestoreAdapter';

const animalsRef = collection(db, 'animals');
const BATCH_LIMIT = 500;

// [Repository 패턴] 개체 데이터 접근을 담당합니다. 화면·서비스는 Firestore API를 직접 호출하지 않고
// list / get / create / update / remove 같은 컬렉션 형태의 인터페이스만 사용합니다.
// (localStorage 구현 → Firestore 구현으로 교체할 때 화면 코드를 바꾸지 않았습니다.)
// 모든 조회는 로그인한 사용자(ownerId)의 데이터로 한정하며, 최종 권한 검사는 Security Rules가 합니다.
const firestoreAnimalRepository = {
  list() {
    return runDataTask(async () => {
      const snapshot = await getDocs(query(animalsRef, where('ownerId', '==', requireUid())));
      return snapshot.docs.map(toAnimal).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  },

  get(id) {
    return runDataTask(async () => {
      const snapshot = await getDoc(doc(animalsRef, id));
      return snapshot.exists() ? toAnimal(snapshot) : null;
    });
  },

  create(data) {
    return runDataTask(async () => {
      const ownerId = requireUid();
      const ref = await addDoc(animalsRef, {
        tagNumber: data.tagNumber,
        name: data.name ?? '',
        memo: data.memo ?? '',
        species: data.species,
        sex: data.sex,
        birthDate: data.birthDate,
        ownerId,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return toAnimal(await getDoc(ref));
    });
  },

  update(id, changes) {
    return runDataTask(async () => {
      const ref = doc(animalsRef, id);
      await updateDoc(ref, { ...changes, updatedAt: serverTimestamp() });
      return toAnimal(await getDoc(ref));
    });
  },

  /**
   * 개체와 그 개체의 건강 기록을 함께 삭제합니다.
   * 일괄 쓰기(batch) 한 번은 최대 500건이므로 나누어 처리하되, 개체 문서는 첫 묶음에 넣습니다.
   * (출하·폐사 개체의 기록은 개체가 사라진 뒤에만 삭제가 허용되기 때문 — firestore.rules 참고)
   */
  remove(id) {
    return runDataTask(async () => {
      const ownerId = requireUid();
      const records = await getDocs(
        query(collection(db, 'healthRecords'), where('ownerId', '==', ownerId), where('animalId', '==', id)),
      );
      const refs = [doc(animalsRef, id), ...records.docs.map((snapshot) => snapshot.ref)];
      for (let start = 0; start < refs.length; start += BATCH_LIMIT) {
        const batch = writeBatch(db);
        refs.slice(start, start + BATCH_LIMIT).forEach((ref) => batch.delete(ref));
        await batch.commit();
      }
    });
  },
};

// 조회 결과를 사용자별로 30초간 캐시하는 데코레이터를 씌워 내보냅니다. (Decorator, ./withCache.js)
export const animalRepository = withCache(firestoreAnimalRepository, {
  readMethods: ['list', 'get'],
  scope: currentUidOrEmpty,
});
