// 라벨 + 입력 요소 + 오류 메시지를 묶는 공통 폼 필드
function Field({ label, error, className, children }) {
  const classes = ['field', className, error && 'has-error'].filter(Boolean).join(' ');
  return (
    <label className={classes}>
      <span className="field-label">{label}</span>
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export default Field;
