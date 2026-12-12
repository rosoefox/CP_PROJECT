import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AnimalForm from '../components/AnimalForm';
import EarTag from '../components/EarTag';
import HealthRecordForm from '../components/HealthRecordForm';
import StatusBadge from '../components/StatusBadge';
import { animalRepository } from '../repositories/animalRepository';
import { recordRepository } from '../repositories/recordRepository';
import { livestockService } from '../services';
import { getAnimalState } from '../domain/animalState';
import { getSpecies } from '../domain/species';
import { detectAnomalies } from '../domain/anomaly';

function AnimalDetailPage() {
  const { animalId } = useParams();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusError, setStatusError] = useState('');
  const [recordError, setRecordError] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    Promise.all([animalRepository.get(animalId), recordRepository.listByAnimal(animalId)])
      .then(([foundAnimal, foundRecords]) => {
        setAnimal(foundAnimal);
        setRecords(foundRecords);
      })
      .catch((e) => setError(`개체 정보를 불러오지 못했습니다. ${e.message}`))
      .finally(() => setLoading(false));
  }, [animalId]);

  if (loading) return <p className="muted">불러오는 중…</p>;
  if (error) return <p className="alert alert-danger">{error}</p>;
  if (!animal) {
    return (
      <div className="empty">
        <p>존재하지 않는 개체입니다.</p>
        <Link to="/animals">개체 목록으로</Link>
      </div>
    );
  }

  const species = getSpecies(animal.species);
  const state = getAnimalState(animal.status);

  const handleStatusChange = async (event) => {
    const nextKey = event.target.value;
    if (!nextKey) return;
    try {
      setStatusError('');
      const nextState = state.changeTo(nextKey); // 허용되지 않은 전이면 오류
      const message = nextState.confirmMessage();
      if (message && !window.confirm(message)) return;
      setAnimal(await livestockService.changeStatus(animal, nextState.key));
    } catch (e) {
      setStatusError(e.message);
    }
  };

  // 가장 이른 건강 기록 날짜: 출생일을 이보다 늦게 고칠 수 없습니다.
  const firstRecordDate = records.reduce((min, record) => (!min || record.date < min ? record.date : min), '');

  const handleUpdateAnimal = async (input) => {
    setAnimal(await livestockService.updateAnimal(animal, input));
    setEditing(false);
  };

  const handleCreateRecord = async (data) => {
    // 저장·이상 징후 판정·알림 발행은 서비스가 처리
    const { record } = await livestockService.addHealthRecord(animal, data, records);
    setRecords((prev) => [record, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
  };

  const handleDeleteAnimal = async () => {
    const message = `${animal.tagNumber} 개체와 건강 기록 ${records.length}건을 모두 삭제할까요?\n삭제한 데이터는 되돌릴 수 없습니다. (출하·폐사 이력을 남기려면 상태 변경을 사용하세요.)`;
    if (!window.confirm(message)) return;
    try {
      setStatusError('');
      await livestockService.deleteAnimal(animal);
      navigate('/animals', { replace: true });
    } catch (e) {
      setStatusError(e.message);
    }
  };

  const handleDeleteRecord = async (record) => {
    if (!window.confirm(`${record.date} 기록을 삭제할까요? 삭제한 기록은 되돌릴 수 없습니다.`)) return;
    try {
      setRecordError('');
      await livestockService.deleteHealthRecord(animal, record);
      setRecords((prev) => prev.filter((item) => item.id !== record.id));
    } catch (e) {
      setRecordError(e.message);
    }
  };

  return (
    <section>
      <Link to="/animals" className="back-link">← 개체 목록</Link>

      <div className="card detail-header">
        <span className="detail-icon" aria-hidden="true">{species.icon}</span>
        <div className="animal-main">
          <h2>
            <EarTag large>{animal.tagNumber}</EarTag>
            {animal.name}
          </h2>
          <p className="muted">
            {species.label} · {animal.sex === 'F' ? '암' : '수'} · {animal.birthDate}생
            {species.normalTemp && ` · 정상 체온 ${species.normalTemp.min}~${species.normalTemp.max}℃`}
          </p>
          {animal.memo && <p className="animal-memo">{animal.memo}</p>}
        </div>
        <div className="detail-status">
          <StatusBadge status={animal.status} />
          {state.allowedNext().length > 0 && (
            <select value="" onChange={handleStatusChange} aria-label="상태 변경">
              <option value="">상태 변경</option>
              {state.allowedNext().map((key) => (
                <option key={key} value={key}>
                  {getAnimalState(key).label}
                </option>
              ))}
            </select>
          )}
          {!state.isTerminal && !editing && (
            <button className="btn btn-small" onClick={() => setEditing(true)}>
              정보 수정
            </button>
          )}
          <button className="btn btn-small btn-danger" onClick={handleDeleteAnimal}>
            개체 삭제
          </button>
        </div>
      </div>
      {statusError && <p className="alert alert-danger">{statusError}</p>}

      {editing && (
        <AnimalForm
          animal={animal}
          firstRecordDate={firstRecordDate || undefined}
          onSubmit={handleUpdateAnimal}
          onCancel={() => setEditing(false)}
        />
      )}

      {state.canAddRecord() ? (
        <HealthRecordForm
          animal={animal}
          existingDates={records.map((record) => record.date)}
          onSubmit={handleCreateRecord}
        />
      ) : (
        <p className="card muted">{state.label} 처리된 개체는 새 기록을 추가할 수 없습니다.</p>
      )}

      <h3>건강 기록</h3>
      {recordError && <p className="alert alert-danger">{recordError}</p>}
      {records.length === 0 ? (
        <div className="empty">아직 기록이 없습니다.</div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>날짜</th>
                <th>체온</th>
                <th>사료</th>
                <th>체중</th>
                <th>판정</th>
                <th>메모</th>
                {state.canAddRecord() && <th aria-label="관리" />}
              </tr>
            </thead>
            <tbody>
              {records.map((record) => {
                const alerts = detectAnomalies(record, records, animal.species);
                return (
                  <tr key={record.id}>
                    <td>{record.date}</td>
                    <td>{record.temperature != null ? `${record.temperature}℃` : '-'}</td>
                    <td>{record.feedKg != null ? `${record.feedKg}kg` : '-'}</td>
                    <td>{record.weightKg != null ? `${record.weightKg}kg` : '-'}</td>
                    <td className="cell-wrap">
                      {alerts.length === 0 ? (
                        <span className="badge badge-ok">정상</span>
                      ) : (
                        alerts.map((alert) => (
                          <span key={alert.type} className={`badge badge-${alert.level}`} title={alert.message}>
                            {alert.message}
                          </span>
                        ))
                      )}
                    </td>
                    <td className="cell-wrap muted">{record.note || ''}</td>
                    {state.canAddRecord() && (
                      <td>
                        <button className="btn btn-small btn-danger" onClick={() => handleDeleteRecord(record)}>
                          삭제
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AnimalDetailPage;
