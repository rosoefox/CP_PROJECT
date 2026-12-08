// 로그인 화면의 농장 그림: 언덕 · 빨간 외양간 · 나무 울타리 · 가축
// 장식용이므로 화면 낭독기에서는 숨깁니다.
const FENCE_POSTS = Array.from({ length: 15 }, (_, i) => 6 + i * 28);

function FarmScene({ animals = [] }) {
  return (
    <div className="farm-scene" aria-hidden="true">
      <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">
        <path className="hill-far" d="M0 82 C 80 40 170 52 250 78 S 360 66 400 58 V160 H0 Z" />

        <g className="barn" transform="translate(262 30)">
          <path className="barn-roof" d="M-8 34 L42 0 L92 34 Z" />
          <rect className="barn-wall" x="2" y="32" width="80" height="52" />
          <rect className="barn-trim-fill" x="34" y="12" width="16" height="14" />
          <rect className="barn-door" x="27" y="50" width="30" height="34" />
          <path className="barn-trim" d="M27 50 L57 84 M57 50 L27 84 M27 50 H57 V84 H27 Z" />
        </g>

        <path className="hill-near" d="M0 114 C 100 92 200 102 300 118 S 380 110 400 106 V160 H0 Z" />

        <g className="fence">
          <rect x="0" y="124" width="400" height="5" rx="2" />
          <rect x="0" y="138" width="400" height="5" rx="2" />
          {FENCE_POSTS.map((x) => (
            <rect key={x} x={x} y="114" width="8" height="40" rx="2" />
          ))}
        </g>
      </svg>
      <div className="farm-scene-animals">
        {animals.map((icon) => (
          <span key={icon}>{icon}</span>
        ))}
      </div>
    </div>
  );
}

export default FarmScene;
