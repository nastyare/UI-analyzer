import React from 'react';
const CARDS = [
  { id:1, icon:'✦', lines:['Анализ за 2 минуты','Цвета, типографика,','вёрстка и доступность'], prompt:'Расскажи, как работает анализ интерфейса' },
  { id:2, icon:'≡', lines:['Требуется только URL или','скриншот —','ничего больше!'], prompt:'Как загрузить сайт для анализа?' },
  { id:3, icon:'◎', lines:['ИИ проанализирует дизайн','и сформирует подробный','отчёт с рекомендациями'], prompt:'Что входит в детальный отчёт?' },
];
export default function FeatureCards({ onPrompt }) {
  return (
    <div className="feature-cards">
      {CARDS.map(c => (
        <button key={c.id} className="feature-card" onClick={() => onPrompt(c.prompt)}>
          <span className="feature-card__icon">{c.icon}</span>
          <div className="feature-card__text">{c.lines.map((l,i) => <span key={i}>{l}</span>)}</div>
        </button>
      ))}
    </div>
  );
}
