// SupportChat.jsx
import React, { useState, useRef, useEffect } from 'react';

const TOPICS = [
  { id: 'product', label: 'Вопрос по продукту' },
  { id: 'bug',     label: 'Сообщить об ошибке' },
  { id: 'billing', label: 'Финансовые вопросы' },
  { id: 'setup',   label: 'Помощь с настройкой' },
  { id: 'other',   label: 'Другой вопрос' },
];
const BOT_REPLIES = {
  product: 'Расскажите подробнее — постараемся помочь быстро.',
  bug:     'Опишите ошибку: что делали, что произошло и в каком браузере.',
  billing: 'По финансовым вопросам пишите на billing@uianalyzer.ru.',
  setup:   'Что именно не получается настроить? Опишите ситуацию.',
  other:   'Пишите — мы на связи и ответим как можно скорее.',
};

export function SupportChat({ onClose }) {
  const [topic, setTopic] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleTopic = t => {
    setTopic(t);
    setMessages([{ role: 'user', text: t.label }, { role: 'bot', text: BOT_REPLIES[t.id] }]);
  };
  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const text = input.trim(); setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setSending(true);
    await new Promise(r => setTimeout(r, 900));
    setMessages(prev => [...prev, { role: 'bot', text: 'Спасибо! Наш специалист свяжется с вами в ближайшее время.' }]);
    setSending(false);
  };

  return (
    <div className="sc-wrap">
      <div className="sc-header">
        <div className="sc-header__avatar">✦</div>
        <div className="sc-header__info">
          <span className="sc-header__title">Чат поддержки</span>
          <span className="sc-header__status">● Онлайн</span>
        </div>
        <button className="sc-header__close" onClick={onClose}>✕</button>
      </div>
      <div className="sc-body">
        <div className="sc-msg sc-msg--bot">
          <div className="sc-msg__avatar">🤖</div>
          <div className="sc-msg__bubble">Привет! Выберите тему обращения или напишите сразу.</div>
        </div>
        {!topic && (
          <div className="sc-topics">
            {TOPICS.map(t => <button key={t.id} className="sc-topic-btn" onClick={() => handleTopic(t)}>{t.label}</button>)}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`sc-msg sc-msg--${m.role}`}>
            {m.role === 'bot' && <div className="sc-msg__avatar">🤖</div>}
            <div className="sc-msg__bubble">{m.text}</div>
          </div>
        ))}
        {sending && <div className="sc-msg sc-msg--bot"><div className="sc-msg__avatar">🤖</div><div className="sc-msg__bubble sc-msg__bubble--typing"><span/><span/><span/></div></div>}
        <div ref={bottomRef}/>
      </div>
      <div className="sc-footer">
        {topic ? <>
          <textarea className="sc-input" placeholder="Напишите сообщение…" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();handleSend();}}} rows={1} disabled={sending}/>
          <button className={`sc-send ${input.trim()?'sc-send--active':''}`} onClick={handleSend} disabled={!input.trim()||sending}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </> : <p className="sc-footer__hint">Выберите тему, чтобы написать сообщение</p>}
      </div>
    </div>
  );
}

export default function SupportButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="support-btn" onClick={() => setOpen(v => !v)} aria-label="Поддержка">
        {open ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 015.12 2.12C14.12 12.88 12 13 12 15" strokeLinecap="round"/><circle cx="12" cy="18.5" r=".5" fill="currentColor"/></svg>
        )}
      </button>
      {open && <SupportChat onClose={() => setOpen(false)}/>}
    </>
  );
}
