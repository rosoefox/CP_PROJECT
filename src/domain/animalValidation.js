import { SPECIES } from './species';
import { chain, maxLength, oneOf, pattern, required, rule, validateFields } from './validators';

const TAG_PATTERN = /^[A-Za-z0-9-]{1,20}$/;
// 개체 설명(특징·메모) 최대 길이 (firestore.rules도 동일)
export const MEMO_MAX = 200;

// 필드별 검증 사슬 (Chain of Responsibility, src/domain/validators.js)
const animalSchema = {
  tagNumber: chain(
    required('개체번호를 입력해주세요.'),
    pattern(TAG_PATTERN, '개체번호는 영문·숫자·하이픈(-) 20자 이내로 입력해주세요.'),
    rule((tag, ctx) => !ctx.existingTags.includes(tag), '이미 등록된 개체번호입니다.'),
  ),
  species: chain(rule((species) => Boolean(SPECIES[species]), '축종을 선택해주세요.')),
  sex: chain(oneOf(['M', 'F'], '성별을 선택해주세요.')),
  birthDate: chain(
    required('출생일을 입력해주세요.'),
    rule((date, ctx) => date <= ctx.today, '출생일은 오늘 이후일 수 없습니다.'),
  ),
  name: chain(maxLength(30, '이름은 30자 이내로 입력해주세요.')),
  memo: chain(maxLength(MEMO_MAX, `설명은 ${MEMO_MAX}자 이내로 입력해주세요.`)),
};

/**
 * 개체 등록 입력을 검사합니다.
 * @param {object} input  { tagNumber, species, sex, birthDate, name, memo }
 * @param {object} options { existingTags: string[], today: 'YYYY-MM-DD' }
 * @returns {object} 필드별 오류 메시지. 비어 있으면 유효합니다.
 */
export function validateAnimal(input, { existingTags = [], today = todayString() } = {}) {
  const normalized = { ...input, tagNumber: (input.tagNumber ?? '').trim(), name: input.name ?? '', memo: input.memo ?? '' };
  return validateFields(animalSchema, normalized, { existingTags, today });
}

// 수정할 수 있는 필드. 개체번호(귀표 번호)는 바꿀 수 없습니다. (firestore.rules도 동일하게 거절)
export const EDITABLE_FIELDS = ['name', 'species', 'sex', 'birthDate', 'memo'];

// 등록 사슬에서 개체번호를 빼고, 출생일 사슬 끝에 "첫 건강 기록 날짜 이전" 단계를 추가합니다.
// (처리기는 setNext로 연결되는 객체라 사슬마다 새로 만듭니다.)
const animalEditSchema = {
  species: animalSchema.species,
  sex: animalSchema.sex,
  name: animalSchema.name,
  memo: animalSchema.memo,
  birthDate: chain(
    required('출생일을 입력해주세요.'),
    rule((date, ctx) => date <= ctx.today, '출생일은 오늘 이후일 수 없습니다.'),
    rule(
      (date, ctx) => !ctx.firstRecordDate || date <= ctx.firstRecordDate,
      '첫 건강 기록 날짜보다 늦은 출생일로 바꿀 수 없습니다.',
    ),
  ),
};

/**
 * 개체 정보 수정 입력을 검사합니다.
 * @param {object} input  { species, sex, birthDate, name, memo }
 * @param {object} options { today, firstRecordDate: 가장 이른 건강 기록 날짜(없으면 생략) }
 */
export function validateAnimalEdit(input, { today = todayString(), firstRecordDate } = {}) {
  return validateFields(animalEditSchema, { ...input, name: input.name ?? '', memo: input.memo ?? '' }, { today, firstRecordDate });
}

// 앞뒤 공백을 지우고 저장하는 글자 입력 필드
const TRIMMED_FIELDS = ['name', 'memo'];

/** 수정 입력 중 실제로 바뀐 필드만 골라냅니다. (이름·설명은 앞뒤 공백 제거) */
export function changedAnimalFields(animal, input) {
  const changes = {};
  for (const field of EDITABLE_FIELDS) {
    const value = TRIMMED_FIELDS.includes(field) ? (input[field] ?? '').trim() : input[field];
    if (value !== undefined && value !== (animal[field] ?? '')) changes[field] = value;
  }
  return changes;
}

export function todayString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
