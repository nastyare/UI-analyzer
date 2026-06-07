import React from 'react';
export default function Sidebar({ sessions = [], activeId, onNew, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__header"><span>◷</span><span>История чатов</span></div>
      <button className="sidebar__new-btn" onClick={onNew}><span>✦</span> Новый чат</button>
      <ul className="sidebar__sessions">
        {sessions.length === 0 && <li className="sidebar__empty">Нет сохранённых чатов</li>}
        {sessions.map(s => (
          <li key={s.id} className={`sidebar__session ${s.id === activeId ? 'sidebar__session--active' : ''}`} onClick={() => onSelect(s.id)}>
            <span className="sidebar__session-title">{s.title}</span>
            <span className="sidebar__session-date">{s.date}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
