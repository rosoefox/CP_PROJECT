import { useEffect, useState } from 'react';
import { applyTheme, nextTheme, readSavedTheme, resolveTheme, saveTheme, systemPrefersDark } from '../lib/theme';

// 헤더의 밝게/어둡게 전환 버튼 (☀️ / 🌙)
function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || resolveTheme(readSavedTheme(), systemPrefersDark()),
  );

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // 직접 고른 적이 없으면, 운영체제 설정이 바뀔 때 함께 바뀝니다.
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;
    const handleChange = (event) => {
      if (!readSavedTheme()) setTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const handleClick = () => {
    const next = nextTheme(theme);
    saveTheme(next);
    setTheme(next);
  };

  const label = theme === 'dark' ? '밝은 화면으로 전환' : '어두운 화면으로 전환';
  return (
    <button type="button" className={`theme-toggle ${className}`.trim()} onClick={handleClick} aria-label={label} title={label}>
      <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
    </button>
  );
}

export default ThemeToggle;
