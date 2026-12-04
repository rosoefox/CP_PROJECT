import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createLivestockService } from './livestockService';
import { EventBus, EVENTS } from '../lib/eventBus';

// Firestore 대신 쓰는 가짜 저장소
function fakeRepositories() {
  return {
    animalRepository: {
      create: vi.fn(async (data) => ({ ...data, id: 'a1', status: 'active' })),
      update: vi.fn(async (id, changes) => ({ id, species: 'cattle', ...changes })),
      remove: vi.fn(async () => {}),
    },
    recordRepository: {
      create: vi.fn(async (animalId, data) => ({ ...data, id: `${animalId}_${data.date}`, animalId })),
      remove: vi.fn(async () => {}),
      clearCache: vi.fn(),
    },
  };
}

describe('livestockService', () => {
  let repos;
  let events;
  let service;

  beforeEach(() => {
    repos = fakeRepositories();
    events = new EventBus();
    service = createLivestockService({ ...repos, events });
  });

  it('정상 기록은 저장 후 RECORD_CREATED만 발행', async () => {
    const created = vi.fn();
    const anomaly = vi.fn();
    events.subscribe(EVENTS.RECORD_CREATED, created);
    events.subscribe(EVENTS.ANOMALY_DETECTED, anomaly);

    const animal = { id: 'a1', species: 'cattle', status: 'active' };
    const { alerts } = await service.addHealthRecord(animal, { date: '2026-11-20', temperature: 38.5 }, []);

    expect(repos.recordRepository.create).toHaveBeenCalledWith('a1', { date: '2026-11-20', temperature: 38.5 });
    expect(alerts).toEqual([]);
    expect(created).toHaveBeenCalledTimes(1);
    expect(anomaly).not.toHaveBeenCalled();
  });

  it('이상 징후가 있으면 ANOMALY_DETECTED를 위험 수준과 함께 발행', async () => {
    const anomaly = vi.fn();
    events.subscribe(EVENTS.ANOMALY_DETECTED, anomaly);

    const animal = { id: 'a1', species: 'cattle', status: 'treatment' };
    await service.addHealthRecord(animal, { date: '2026-11-20', temperature: 40.5 }, []);

    expect(anomaly).toHaveBeenCalledTimes(1);
    expect(anomaly.mock.calls[0][0]).toMatchObject({ level: 'danger', animal });
  });

  it('출하·폐사 개체는 저장하지 않고 오류', async () => {
    const animal = { id: 'a1', species: 'cattle', status: 'dead' };
    await expect(service.addHealthRecord(animal, { date: '2026-11-20', temperature: 38.5 }, [])).rejects.toThrow(
      '폐사 처리된 개체',
    );
    expect(repos.recordRepository.create).not.toHaveBeenCalled();
  });

  it('정보 수정: 바뀐 필드만 저장하고 ANIMAL_UPDATED 발행', async () => {
    const updated = vi.fn();
    events.subscribe(EVENTS.ANIMAL_UPDATED, updated);

    const animal = { id: 'a1', tagNumber: 'KR-0001', name: '순이', species: 'cattle', sex: 'F', birthDate: '2025-03-01', status: 'treatment' };
    await service.updateAnimal(animal, { ...animal, name: '복순이' });

    expect(repos.animalRepository.update).toHaveBeenCalledWith('a1', { name: '복순이' });
    expect(updated.mock.calls[0][0]).toMatchObject({ fields: ['name'] });
  });

  it('정보 수정: 바뀐 게 없으면 저장·발행하지 않고 원래 개체 반환', async () => {
    const updated = vi.fn();
    events.subscribe(EVENTS.ANIMAL_UPDATED, updated);

    const animal = { id: 'a1', name: '순이', species: 'cattle', sex: 'F', birthDate: '2025-03-01', status: 'active' };
    await expect(service.updateAnimal(animal, { ...animal })).resolves.toBe(animal);
    expect(repos.animalRepository.update).not.toHaveBeenCalled();
    expect(updated).not.toHaveBeenCalled();
  });

  it('정보 수정: 출하·폐사 개체는 수정하지 않음', async () => {
    const animal = { id: 'a1', name: '순이', status: 'dead' };
    await expect(service.updateAnimal(animal, { name: '새 이름' })).rejects.toThrow('폐사 처리된 개체는 정보를 수정할 수 없습니다.');
    expect(repos.animalRepository.update).not.toHaveBeenCalled();
  });

  it('상태 변경: 허용된 전이는 저장 후 ANIMAL_STATUS_CHANGED 발행', async () => {
    const changed = vi.fn();
    events.subscribe(EVENTS.ANIMAL_STATUS_CHANGED, changed);

    await service.changeStatus({ id: 'a1', status: 'active' }, 'treatment');

    expect(repos.animalRepository.update).toHaveBeenCalledWith('a1', { status: 'treatment' });
    expect(changed.mock.calls[0][0]).toMatchObject({ from: 'active', to: 'treatment' });
  });

  it('상태 변경: 허용되지 않은 전이는 저장하지 않음', async () => {
    await expect(service.changeStatus({ id: 'a1', status: 'shipped' }, 'active')).rejects.toThrow();
    expect(repos.animalRepository.update).not.toHaveBeenCalled();
  });

  it('기록 삭제: 삭제 후 RECORD_DELETED 발행', async () => {
    const deleted = vi.fn();
    events.subscribe(EVENTS.RECORD_DELETED, deleted);

    const animal = { id: 'a1', species: 'cattle', status: 'active' };
    const record = { id: 'a1_2026-11-20', date: '2026-11-20' };
    await service.deleteHealthRecord(animal, record);

    expect(repos.recordRepository.remove).toHaveBeenCalledWith('a1', '2026-11-20');
    expect(deleted).toHaveBeenCalledWith({ animal, record });
  });

  it('기록 삭제: 출하·폐사 개체의 기록은 삭제하지 않음', async () => {
    const animal = { id: 'a1', species: 'cattle', status: 'shipped' };
    await expect(service.deleteHealthRecord(animal, { date: '2026-11-20' })).rejects.toThrow('출하 처리된 개체');
    expect(repos.recordRepository.remove).not.toHaveBeenCalled();
  });

  it('개체 삭제: 삭제 후 기록 캐시를 비우고 ANIMAL_DELETED 발행', async () => {
    const deleted = vi.fn();
    events.subscribe(EVENTS.ANIMAL_DELETED, deleted);

    const animal = { id: 'a1', tagNumber: 'KR-001', status: 'dead' };
    await service.deleteAnimal(animal);

    expect(repos.animalRepository.remove).toHaveBeenCalledWith('a1');
    expect(repos.recordRepository.clearCache).toHaveBeenCalled();
    expect(deleted).toHaveBeenCalledWith({ animal });
  });

  it('개체 삭제: 저장소가 실패하면 이벤트를 발행하지 않음', async () => {
    const deleted = vi.fn();
    events.subscribe(EVENTS.ANIMAL_DELETED, deleted);
    repos.animalRepository.remove.mockRejectedValueOnce(new Error('권한이 없습니다.'));

    await expect(service.deleteAnimal({ id: 'a1' })).rejects.toThrow('권한이 없습니다.');
    expect(deleted).not.toHaveBeenCalled();
  });
});
