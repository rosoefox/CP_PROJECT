// 화면 맨 아래의 농장 바닥: 풀밭 · 나무 울타리 · 동물들
// 위쪽 하늘·언덕 배경(FarmBackdrop)과 짝을 이뤄, 내용이 짧아도 화면 아래가 비어 보이지 않게 합니다.
// 장식용이므로 화면 낭독기에서는 숨깁니다(aria-hidden).
// 다크 모드에서는 풀밭이 어두워지고 반딧불이가 깜빡입니다.

const ANIMALS = [
  { icon: '🐄', className: 'walker-1' },
  { icon: '🐖', className: 'walker-2' },
  { icon: '🐔', className: 'walker-3' },
  { icon: '🐐', className: 'walker-4' },
];

function FarmFooter() {
  return (
    <footer className="farm-footer" aria-hidden="true">
      <div className="farm-ground">
        <svg className="ground-grass" viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path
            className="grass-back"
            d="M0 30 C 180 10 360 14 560 28 S 960 46 1160 26 S 1380 16 1440 24 V60 H0 Z"
          />
          <path
            className="grass-front"
            d="M0 44 C 240 30 460 36 700 46 S 1120 34 1300 42 S 1420 48 1440 44 V60 H0 Z"
          />
        </svg>
        <div className="ground-fence" />
        {ANIMALS.map((animal) => (
          <span key={animal.className} className={`ground-animal ${animal.className}`}>
            {animal.icon}
          </span>
        ))}
        <span className="firefly firefly-1" />
        <span className="firefly firefly-2" />
        <span className="firefly firefly-3" />
      </div>
    </footer>
  );
}

export default FarmFooter;
