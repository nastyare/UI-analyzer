import React, { useState, useEffect } from 'react';
const PHASES = [
  'Отлично! Запускаю анализ. Обычно это занимает 30–60 секунд. Я проверю типографику, цветовой контраст, композицию и доступность.',
  'Ещё немного! Составляю список проблем и рекомендаций…',
];
export default function AnalysisLoader() {
  const [phase, setPhase] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(() => { setPhase(1); setVisible(true); }, 300);
    }, 10000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="analysis-loader">
      <div className="analysis-loader__ring">
        <svg viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.08)" strokeWidth="3"/>
          <circle cx="24" cy="24" r="20" stroke="#2646c8" strokeWidth="3" strokeLinecap="round" strokeDasharray="90 35" className="analysis-loader__arc"/>
        </svg>
        <span className="analysis-loader__icon">✦</span>
      </div>
      <p className={`analysis-loader__text ${visible ? 'analysis-loader__text--visible' : ''}`}>{PHASES[phase]}</p>
    </div>
  );
}
