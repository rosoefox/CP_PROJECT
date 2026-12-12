import { describe, it, expect } from 'vitest';
import { changedAnimalFields, validateAnimal, validateAnimalEdit } from './animalValidation';

const valid = { tagNumber: 'KR-0001', species: 'cattle', sex: 'F', birthDate: '2025-03-01', name: '누렁이' };
const opts = { today: '2026-11-23' };

describe('validateAnimal', () => {
  it('올바른 입력은 오류 없음', () => {
    expect(validateAnimal(valid, opts)).toEqual({});
  });

  it('개체번호 누락·형식 오류', () => {
    expect(validateAnimal({ ...valid, tagNumber: '  ' }, opts).tagNumber).toBeDefined();
    expect(validateAnimal({ ...valid, tagNumber: '번호#1' }, opts).tagNumber).toBeDefined();
  });

  it('이미 등록된 개체번호는 거부', () => {
    const errors = validateAnimal(valid, { ...opts, existingTags: ['KR-0001'] });
    expect(errors.tagNumber).toBe('이미 등록된 개체번호입니다.');
  });

  it('알 수 없는 축종·성별은 거부', () => {
    const errors = validateAnimal({ ...valid, species: 'dragon', sex: 'X' }, opts);
    expect(errors.species).toBeDefined();
    expect(errors.sex).toBeDefined();
  });

  it('미래 출생일은 거부, 오늘은 허용', () => {
    expect(validateAnimal({ ...valid, birthDate: '2026-11-24' }, opts).birthDate).toBeDefined();
    expect(validateAnimal({ ...valid, birthDate: '2026-11-23' }, opts).birthDate).toBeUndefined();
  });
});

describe('validateAnimalEdit', () => {
  const edit = { species: 'cattle', sex: 'F', birthDate: '2025-03-01', name: '누렁이' };

  it('개체번호 없이도 유효 (개체번호는 수정 대상이 아님)', () => {
    expect(validateAnimalEdit(edit, opts)).toEqual({});
  });

  it('등록과 같은 규칙으로 축종·성별·이름·미래 출생일을 검사', () => {
    const errors = validateAnimalEdit({ species: 'dragon', sex: '', birthDate: '2026-12-01', name: 'x'.repeat(31) }, opts);
    expect(Object.keys(errors).sort()).toEqual(['birthDate', 'name', 'sex', 'species']);
  });

  it('첫 건강 기록보다 늦은 출생일은 거부, 같은 날은 허용', () => {
    const context = { ...opts, firstRecordDate: '2025-06-01' };
    expect(validateAnimalEdit({ ...edit, birthDate: '2025-06-02' }, context).birthDate).toBe(
      '첫 건강 기록 날짜보다 늦은 출생일로 바꿀 수 없습니다.',
    );
    expect(validateAnimalEdit({ ...edit, birthDate: '2025-06-01' }, context)).toEqual({});
  });
});

describe('설명(memo)', () => {
  it('비어 있어도 되고, 200자를 넘으면 오류', () => {
    expect(validateAnimal({ ...valid, memo: '' }, { today: '2026-12-12' })).toEqual({});
    expect(validateAnimal({ ...valid, memo: 'x'.repeat(201) }, { today: '2026-12-12' })).toHaveProperty('memo');
    expect(validateAnimalEdit({ species: 'cattle', sex: 'F', birthDate: '2025-03-01', memo: 'x'.repeat(201) }, { today: '2026-12-12' })).toHaveProperty('memo');
  });

  it('바뀐 설명만 앞뒤 공백을 지워 골라냄 (기존 문서에 설명이 없어도 됨)', () => {
    const animal = { species: 'cattle', sex: 'F', birthDate: '2025-03-01', name: '누렁이' };
    expect(changedAnimalFields(animal, { ...animal, memo: '  온순함 ' })).toEqual({ memo: '온순함' });
    expect(changedAnimalFields(animal, { ...animal, memo: '   ' })).toEqual({});
  });
});

describe('changedAnimalFields', () => {
  const animal = { tagNumber: 'KR-0001', species: 'cattle', sex: 'F', birthDate: '2025-03-01', name: '누렁이' };

  it('바뀐 필드만 반환하고, 이름은 앞뒤 공백을 제거', () => {
    expect(changedAnimalFields(animal, { ...animal, name: '  황소 ', sex: 'M' })).toEqual({ name: '황소', sex: 'M' });
  });

  it('개체번호는 입력에 있어도 변경 대상에서 제외', () => {
    expect(changedAnimalFields(animal, { ...animal, tagNumber: 'KR-9999' })).toEqual({});
  });

  it('이름이 없던 개체에 빈 이름을 넣으면 변경 없음', () => {
    expect(changedAnimalFields({ ...animal, name: undefined }, { ...animal, name: ' ' })).toEqual({});
  });
});
