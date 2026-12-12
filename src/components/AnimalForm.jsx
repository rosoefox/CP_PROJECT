import { useState } from 'react';
import { SPECIES_OPTIONS } from '../domain/species';
import { MEMO_MAX, todayString, validateAnimal, validateAnimalEdit } from '../domain/animalValidation';
import Field from './Field';

const EMPTY = { tagNumber: '', name: '', species: '', sex: '', birthDate: '', memo: '' };

const toFormValues = (animal) => ({
  tagNumber: animal.tagNumber,
  name: animal.name ?? '',
  species: animal.species,
  sex: animal.sex,
  birthDate: animal.birthDate,
  memo: animal.memo ?? '',
});

/**
 * 개체 등록·수정 폼
 * - 등록: animal 없이 사용. existingTags로 개체번호 중복을 검사합니다.
 * - 수정: animal을 넘기면 현재 값으로 채워지고, 개체번호는 바꿀 수 없습니다.
 *         firstRecordDate(가장 이른 건강 기록 날짜)보다 늦은 출생일은 거절합니다.
 */
function AnimalForm({ animal, existingTags = [], firstRecordDate, onSubmit, onCancel }) {
  const isEdit = Boolean(animal);
  const [values, setValues] = useState(() => (isEdit ? toFormValues(animal) : EMPTY));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = isEdit
      ? validateAnimalEdit(values, { firstRecordDate })
      : validateAnimal(values, { existingTags });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    setSubmitError('');
    try {
      await onSubmit({ ...values, tagNumber: values.tagNumber.trim(), name: values.name.trim(), memo: values.memo.trim() });
      if (!isEdit) setValues(EMPTY);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h3>{isEdit ? '개체 정보 수정' : '새 개체 등록'}</h3>
      <div className="form-grid">
        <Field label={isEdit ? '개체번호 (변경 불가)' : '개체번호 *'} error={errors.tagNumber}>
          <input
            name="tagNumber"
            value={values.tagNumber}
            onChange={handleChange}
            placeholder="예: KR-0001"
            disabled={isEdit}
          />
        </Field>
        <Field label="이름" error={errors.name}>
          <input name="name" value={values.name} onChange={handleChange} placeholder="선택 입력" />
        </Field>
        <Field label="축종 *" error={errors.species}>
          <select name="species" value={values.species} onChange={handleChange}>
            <option value="">선택</option>
            {SPECIES_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="성별 *" error={errors.sex}>
          <select name="sex" value={values.sex} onChange={handleChange}>
            <option value="">선택</option>
            <option value="F">암</option>
            <option value="M">수</option>
          </select>
        </Field>
        <Field label="출생일 *" error={errors.birthDate}>
          <input
            type="date"
            name="birthDate"
            value={values.birthDate}
            max={firstRecordDate && firstRecordDate < todayString() ? firstRecordDate : todayString()}
            onChange={handleChange}
          />
        </Field>
        <Field label="설명" error={errors.memo} className="field-wide">
          <input
            name="memo"
            value={values.memo}
            onChange={handleChange}
            maxLength={MEMO_MAX}
            placeholder="선택 입력 · 예: 왼쪽 뒷다리 흰 반점, 온순함"
          />
        </Field>
      </div>
      {submitError && <p className="alert alert-danger">{submitError}</p>}
      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>
          취소
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? '저장 중…' : isEdit ? '수정 저장' : '등록'}
        </button>
      </div>
    </form>
  );
}

export default AnimalForm;
