// 화면 위쪽의 농장 배경: 하늘 그라데이션 · 해(밤에는 달과 별) · 구름 · 언덕
// 장식용이므로 화면 낭독기에서는 숨기고(aria-hidden), 클릭을 가로채지 않습니다.
// 색은 모두 CSS 변수(--color-sky-*, --color-cloud, --color-hill-*)라 다크 모드에서 밤 풍경으로 바뀝니다.

function Cloud({ className }) {
  return (
    <svg className={`cloud ${className}`} viewBox="0 0 120 52">
      <ellipse cx="30" cy="36" rx="24" ry="14" />
      <ellipse cx="56" cy="24" rx="24" ry="20" />
      <ellipse cx="84" cy="32" rx="22" ry="16" />
      <ellipse cx="62" cy="40" rx="40" ry="12" />
    </svg>
  );
}

function FarmBackdrop() {
  return (
    <div className="farm-backdrop" aria-hidden="true">
      <div className="sky-stars" />
      <div className="sky-sun" />
      <Cloud className="cloud-1" />
      <Cloud className="cloud-2" />
      <Cloud className="cloud-3" />
      <svg className="hills" viewBox="0 0 1440 140" preserveAspectRatio="none">
        <path
          className="hill-far"
          d="M0 70 C 160 20 330 30 520 64 S 880 110 1080 56 S 1340 30 1440 60 V140 H0 Z"
        />
        <path
          className="hill-near"
          d="M0 104 C 220 70 420 84 640 106 S 1060 78 1250 96 S 1400 112 1440 104 V140 H0 Z"
        />
      </svg>
      <div className="meadow-fade" />
    </div>
  );
}

export default FarmBackdrop;
