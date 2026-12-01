// 개체번호를 실제 가축 귀표(노란 표찰) 모양으로 보여줍니다.
function EarTag({ children, large = false }) {
  return <span className={large ? 'ear-tag ear-tag-large' : 'ear-tag'}>{children}</span>;
}

export default EarTag;
