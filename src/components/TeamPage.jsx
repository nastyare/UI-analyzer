// src/components/TeamPage.jsx
// Командное рабочее пространство: анализ, доска отчётов, участники, токены, настройки.

import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import SupportButton from './SupportButton';

// ── Мок-данные ────────────────────────────────────────────────────────────────

const MOCK_TEAM = {
  id: 'team_1',
  name: 'Команда',
  tokenPool: 340,
  maxTokens: 600,
  subscription: { type: 'TEAM', expiresAt: '27.09.2026' },
};

const MOCK_MEMBERS = [
  { id: 'u1', name: 'Анна К.',     email: 'anna@mail.ru',   role: 'OWNER',  avatar: '👩', lastActive: 'Сегодня' },
  { id: 'u2', name: 'Иван М.',     email: 'ivan@yandex.ru', role: 'EDITOR', avatar: '👨', lastActive: 'Вчера' },
  { id: 'u3', name: 'Мария С.',    email: 'maria@gmail.com',role: 'EDITOR', avatar: '👩', lastActive: '3 дня назад' },
  { id: 'u4', name: 'Дмитрий Л.',  email: 'dima@corp.ru',   role: 'VIEWER', avatar: '🧑', lastActive: 'Неделю назад' },
];

// Полные тексты отчётов для карточек доски
const REPORT_VIPREKLAMA = `🚨 **КРИТИЧЕСКИЕ ПРОБЛЕМЫ**

**1. Цветовой хаос**
На странице использовано более 20 уникальных цветов. Голубое небо, жёлтый логотип, разноцветные иконки категорий и красные телефонные номера создают визуальный шум, не позволяя глазу выделить главное.

**2. Отсутствие визуальной иерархии**
Логотип и телефоны расположены в одной зоне без чёткого приоритета. Пользователь не понимает, на чём сфокусироваться в первую очередь.

**3. Низкая контрастность контактного блока**
Серый текст адреса (#999) на белом фоне даёт контраст 2.8:1 — ниже нормы WCAG 4.5:1.

**4. Мелкие кликабельные элементы**
Иконки категорий (Полиграфия, SEO-оптимизация и др.) имеют кликабельную зону менее 30×30px при минимально допустимых 44×44px.

---

📋 **ПРОБЛЕМЫ С ИЕРАРХИЕЙ**

Навигационное меню и контент страницы визуально не разделены. Блок с иконками категорий перегружен: 9 элементов в одну строку без отступов между смысловыми группами.

---

✅ **РЕКОМЕНДАЦИИ**

• **Приоритет 1 (критично)**

Сократить палитру до 3–4 фирменных цветов
Увеличить размер кликабельных зон до 44×44px
Повысить контраст серого текста до минимум 4.5:1

• **Приоритет 2 (важно)**

Выделить главный заголовок H1 крупнее остального текста
Добавить визуальный разделитель между хедером и контентом
Сгруппировать 9 категорий в 2–3 смысловых раздела

• **Приоритет 3 (рекомендации)**

Выровнять логотип и контакты по единой сетке
Добавить hover-состояния для иконок категорий

⏱ **Примерное время на исправление: 4 часа**`;

const REPORT_WAYFAIR = `🚨 **КРИТИЧЕСКИЕ ПРОБЛЕМЫ**

**1. Перегрузка навигации**
Горизонтальное меню содержит 13 категорий в одну строку. При ширине экрана менее 1280px часть пунктов скрывается без предупреждения, что нарушает доступность навигации.

**2. Смешение языков интерфейса**
Часть текстов на странице — русские (меню, подписи), часть — английские (заголовки баннера, кнопка Shop Now). Это создаёт когнитивную нагрузку и снижает доверие к интерфейсу.

---

📋 **ПРОБЛЕМЫ С ИЕРАРХИЕЙ**

Главный баннер занимает ~60% экрана — это оправдано. Однако правая колонка с двумя блоками Top-Rated Beds и Top Deals имеет равный визуальный вес, хотя первый из них приоритетнее.

---

✅ **РЕКОМЕНДАЦИИ**

• **Приоритет 1 (критично)**

Унифицировать язык интерфейса — использовать один язык на всей странице
Сократить навигацию до 7–8 ключевых категорий, остальное убрать в «Ещё»

• **Приоритет 2 (важно)**

Увеличить визуальный вес первого правого блока (рамка или заголовок крупнее)
Добавить подпись к кнопке Shop Now на языке интерфейса

• **Приоритет 3 (рекомендации)**

Добавить активное состояние текущего раздела в навигации
Улучшить мобильную адаптацию меню

⏱ **Примерное время на исправление: 4–6 часов**`;

const MOCK_ANALYSES = [
  { id: 'a1', url: 'https://www.figma.com/design/..', user: 'Анна',    date: '15 мая, 14:32', status: 'completed', critical: 4, warning: 1, info: 3, tags: ['цвет','иерархия','доступность'], report: REPORT_VIPREKLAMA },
  { id: 'a2', url: 'Screenshot 2025.09.08.png',             user: 'Иван',    date: '14 мая, 09:20', status: 'completed', critical: 2, warning: 3, info: 4, tags: ['навигация','типографика'],       report: REPORT_WAYFAIR },
  { id: 'a3', url: 'https://portfolio.dev',           user: 'Мария',   date: '13 мая, 18:44', status: 'completed', critical: 5, warning: 4, info: 2, tags: ['доступность','цвет'],             report: null },
  { id: 'a5', url: 'Screenshot 2025.11.02.png',              user: 'Дмитрий', date: '10 мая, 15:30', status: 'failed',    critical: 0, warning: 0, info: 0, tags: [],                                 report: null },
];

const URL_REGEX = /^https?:\/\/.+\..+/i;

// ── Вспомогательные компоненты ────────────────────────────────────────────────

function SeverityBadge({ count, type }) {
  if (!count) return null;
  const styles = {
    critical: { bg: 'rgba(224,80,80,0.15)', color: '#e05050' },
    warning:  { bg: 'rgba(240,192,64,0.15)', color: '#f0c040' },
    info:     { bg: 'rgba(91,139,247,0.15)', color: '#7a9fff' },
  };
  const s = styles[type];
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 600,
      padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap' }}>
      {count} {type === 'critical' ? '🔴' : type === 'warning' ? '🟡' : '🔵'}
    </span>
  );
}

function RoleBadge({ role }) {
  const map = {
    OWNER:  { label: 'Владелец', color: '#f0c040' },
    EDITOR: { label: 'Редактор', color: '#5ccf88' },
    VIEWER: { label: 'Наблюдатель', color: '#7a9fff' },
  };
  const r = map[role] || { label: role, color: '#888' };
  return (
    <span style={{ fontSize: 11, fontWeight: 600, color: r.color,
      background: `${r.color}22`, padding: '2px 9px', borderRadius: 10 }}>
      {r.label}
    </span>
  );
}

// ── Вкладка: Анализ ───────────────────────────────────────────────────────────

function AnalysisTab({ tokenPool, onSpendToken }) {
  const [url, setUrl]         = useState('');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase]     = useState(0);
  const [done, setDone]       = useState(false);
  const fileRef = useRef(null);
  const [file, setFile]       = useState(null);

  const isUrl  = URL_REGEX.test(url.trim());
  const isText = url.trim().length > 0 && !isUrl;
  const canRun = (isUrl || file) && tokenPool > 0 && !loading;

  const handleRun = async () => {
    if (!canRun) return;
    setLoading(true); setDone(false); setPhase(0);
    onSpendToken();
    await new Promise(r => setTimeout(r, 10000));
    setPhase(1);
    await new Promise(r => setTimeout(r, 4000));
    setLoading(false); setDone(true);
  };

  return (
    <div className="team-tab-content">
      <div className="team-analysis-box">
        <h3 className="team-section-title">Запустить командный анализ</h3>
        <p className="team-section-desc">Результат будет виден всем участникам команды в общей доске отчётов.</p>

        {/* Поле ввода */}
        <div className={`team-url-wrap ${isUrl ? 'team-url-wrap--ok' : ''} ${isText ? 'team-url-wrap--warn' : ''}`}>
          <button className="team-url-attach" onClick={() => fileRef.current?.click()} title="Прикрепить скриншот">📎</button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
            onChange={e => { if (e.target.files[0]) setFile(e.target.files[0]); }} />
          <input
            className="team-url-input"
            placeholder="Вставьте ссылку на сайт или прикрепите скриншот"
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleRun(); }}
            disabled={loading}
          />
            <button
            className={`team-run-btn ${canRun ? 'team-run-btn--active' : ''}`}
            onClick={handleRun}
            disabled={!canRun}
          >
            {loading ? <span className="team-spinner"/> : 'Запустить'}
          </button>
        </div>

        {isText && (
          <p className="team-warn-text">⚠ Для анализа нужен URL, начинающийся с https://</p>
        )}
        {file && !loading && (
          <div className="team-file-preview">
            <img src={URL.createObjectURL(file)} alt="preview" style={{ maxHeight: 60, borderRadius: 6 }}/>
            <button onClick={() => setFile(null)}>✕</button>
          </div>
        )}

        {/* Лоадер */}
        {loading && (
          <div className="team-loader">
            <div className="team-loader__spinner"/>
            <p className="team-loader__text">
              {phase === 0
                ? 'Запускаю анализ. Проверяю типографику, контраст, композицию и доступность…'
                : 'Ещё немного! Составляю список проблем и рекомендаций…'}
            </p>
          </div>
        )}

        {/* Результат */}
        {done && (
          <div className="team-result">
            <div className="team-result__header">
              <span className="team-result__ok">✓ Анализ завершён</span>
              <button className="team-result__share" onClick={() => {
                navigator.clipboard?.writeText('https://uianalyzer.ru/shared/a_new');
                alert('Ссылка скопирована!');
              }}>
                🔗 Поделиться ссылкой
              </button>
            </div>
            <div className="team-result__badges">
              <SeverityBadge count={4} type="critical"/>
              <SeverityBadge count={7} type="warning"/>
              <SeverityBadge count={3} type="info"/>
            </div>
            <p className="team-result__hint">Результат добавлен в общую доску команды.</p>
          </div>
        )}

        {/* Токены */}
        <div className="team-token-bar">
          <div className="team-token-bar__label">
            <span>◈ Пул токенов команды</span>
            <strong>{tokenPool} / {MOCK_TEAM.maxTokens}</strong>
          </div>
          <div className="team-token-bar__track">
            <div className="team-token-bar__fill" style={{ width: `${(tokenPool / MOCK_TEAM.maxTokens) * 100}%` }}/>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Вкладка: Доска отчётов ────────────────────────────────────────────────────

function ReportModal({ analysis, onClose }) {
  if (!analysis) return null;
  return (
    <div className="team-modal-overlay" onClick={onClose}>
      <div className="team-report-modal" onClick={e => e.stopPropagation()}>
        <div className="team-report-modal__header">
          <div>
            <p className="team-report-modal__url">{analysis.url}</p>
            <p className="team-report-modal__meta">👤 {analysis.user} · {analysis.date}</p>
          </div>
          <button className="team-modal__cancel" onClick={onClose}>✕</button>
        </div>
        <div className="team-report-modal__body">
          {analysis.report ? (
            <div className="team-report-modal__text"><ReactMarkdown>{analysis.report}</ReactMarkdown></div>
          ) : (
            <p style={{color:'var(--text-dim)',fontSize:13}}>Подробный отчёт недоступен для этого анализа.</p>
          )}
        </div>
        <div className="team-report-modal__footer">
          <div className="team-result__badges">
            <SeverityBadge count={analysis.critical} type="critical"/>
            <SeverityBadge count={analysis.warning}  type="warning"/>
            <SeverityBadge count={analysis.info}     type="info"/>
          </div>
          <button className="team-settings-save" onClick={() => {
            navigator.clipboard?.writeText(`https://uianalyzer.ru/shared/${analysis.id}`);
          }}>🔗 Поделиться</button>
        </div>
      </div>
    </div>
  );
}

function BoardTab() {
  const [filter, setFilter]   = useState('all');
  const [search, setSearch]   = useState('');
  const [shared, setShared]   = useState(null);
  const [openReport, setOpenReport] = useState(null);

  const filtered = MOCK_ANALYSES.filter(a => {
    const matchFilter = filter === 'all' || (filter === 'critical' && a.critical > 0) || (filter === 'ok' && a.critical === 0 && a.status === 'completed');
    const matchSearch = a.url.includes(search) || a.user.includes(search);
    return matchFilter && matchSearch;
  });

  const handleShare = (a) => {
    navigator.clipboard?.writeText(`https://uianalyzer.ru/shared/${a.id}`);
    setShared(a.id);
    setTimeout(() => setShared(null), 2000);
  };

  return (
  <>
    <div className="team-tab-content">
      <div className="team-board-toolbar">
        <input
          className="team-search"
          placeholder="🔍 Поиск по URL или автору…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="team-filter-group">
          {[['all','Все'],['critical','С критичными'],['ok','Без ошибок']].map(([v,l]) => (
            <button
              key={v}
              className={`team-filter-btn ${filter === v ? 'team-filter-btn--active' : ''}`}
              onClick={() => setFilter(v)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="team-board-grid">
        {filtered.map(a => (
          <div
            key={a.id}
            className={`team-card ${a.status === 'failed' ? 'team-card--failed' : ''}`}
            onClick={() => a.status === 'completed' && a.report && setOpenReport(a)}
            style={{cursor: a.report ? 'pointer' : 'default'}}
          >
            <div className="team-card__header">
              <span className="team-card__url">{a.url}</span>

              <div className="team-card__actions">
                <button
                  className="team-card__btn"
                  onClick={() => handleShare(a)}
                  title="Поделиться"
                >
                  {shared === a.id ? '✓' : '🔗'}
                </button>
              </div>
            </div>

            <div className="team-card__meta">
              <span className="team-card__author">👤 {a.user}</span>
              <span className="team-card__date">{a.date}</span>
            </div>

            {a.status === 'failed' ? (
              <span className="team-card__failed-label">Ошибка анализа</span>
            ) : (
              <div className="team-card__badges">
                <SeverityBadge count={a.critical} type="critical"/>
                <SeverityBadge count={a.warning} type="warning"/>
                <SeverityBadge count={a.info} type="info"/>
              </div>
            )}

            {a.tags.length > 0 && (
              <div className="team-card__tags">
                {a.tags.map(t => (
                  <span key={t} className="team-tag">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>

    {openReport && (
      <ReportModal
        analysis={openReport}
        onClose={() => setOpenReport(null)}
      />
    )}
  </>
);
}

// ── Вкладка: Участники ────────────────────────────────────────────────────────

function MembersTab() {
  const [members, setMembers]     = useState(MOCK_MEMBERS);
  const [inviteEmail, setInvite]  = useState('');
  const [inviteRole, setRole]     = useState('EDITOR');
  const [inviteSent, setSent]     = useState(false);
  const [showConfirm, setConfirm] = useState(null);

  const handleInvite = () => {
    if (!inviteEmail.includes('@')) return;
    setSent(true);
    setTimeout(() => setSent(false), 2500);
    setInvite('');
  };

  const handleRemove = (id) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    setConfirm(null);
  };

  const handleRoleChange = (id, role) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, role } : m));
  };

  return (
    <div className="team-tab-content">

      {/* Приглашение */}
      <div className="team-invite-box">
        <h3 className="team-section-title">Пригласить участника</h3>
        <div className="team-invite-row">
          <input
            className="team-invite-input"
            placeholder="email участника"
            value={inviteEmail}
            onChange={e => setInvite(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleInvite(); }}
          />
          <select className="team-invite-select" value={inviteRole} onChange={e => setRole(e.target.value)}>
            <option value="EDITOR">Редактор</option>
            <option value="VIEWER">Наблюдатель</option>
          </select>
          <button className={`team-invite-btn ${inviteEmail.includes('@') ? 'team-invite-btn--active' : ''}`} onClick={handleInvite}>
            {inviteSent ? '✓ Отправлено' : 'Пригласить'}
          </button>
        </div>
        <p className="team-section-desc">Приглашение придёт на указанный email. Участник сможет принять его в течение 7 дней.</p>
      </div>

      {/* Список участников */}
      <div className="team-members-list">
        <h3 className="team-section-title">Участники команды</h3>
        {members.map(m => (
          <div key={m.id} className="team-member-row">
            <span className="team-member-avatar">{m.avatar}</span>
            <div className="team-member-info">
              <span className="team-member-name">{m.name}</span>
              <span className="team-member-email">{m.email}</span>
            </div>
            <span className="team-member-active">{m.lastActive}</span>
            {m.role !== 'OWNER' ? (
              <select
                className="team-role-select"
                value={m.role}
                onChange={e => handleRoleChange(m.id, e.target.value)}
              >
                <option value="EDITOR">Редактор</option>
                <option value="VIEWER">Наблюдатель</option>
              </select>
            ) : (
              <RoleBadge role={m.role}/>
            )}
            {m.role !== 'OWNER' && (
              <button className="team-remove-btn" onClick={() => setConfirm(m.id)} title="Удалить из команды">✕</button>
            )}
          </div>
        ))}
      </div>

      {/* Диалог подтверждения удаления */}
      {showConfirm && (
        <div className="team-modal-overlay" onClick={() => setConfirm(null)}>
          <div className="team-modal" onClick={e => e.stopPropagation()}>
            <p className="team-modal__title">Удалить участника?</p>
            <p className="team-modal__desc">Участник потеряет доступ к командному пространству.</p>
            <div className="team-modal__actions">
              <button className="team-modal__cancel" onClick={() => setConfirm(null)}>Отмена</button>
              <button className="team-modal__confirm" onClick={() => handleRemove(showConfirm)}>Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Вкладка: Настройки ────────────────────────────────────────────────────────

function SettingsTab({ team, tokenPool, onGoSubscription, onDelete }) {
  const [name, setName]         = useState(team.name);
  const [showDelete, setDelete] = useState(false);
  const [deleteInput, setDInput]= useState('');

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(`https://uianalyzer.ru/team/${team.id}/join`);
    alert('Ссылка-приглашение скопирована!');
  };

  return (
    <div className="team-tab-content">

      {/* Основная информация */}
      <div className="team-settings-section">
        <h3 className="team-section-title">Основные настройки</h3>
        <div className="team-settings-row">
          <label className="team-settings-label">Название команды</label>
          <div className="team-settings-input-row">
            <input className="team-settings-input" value={name} onChange={e => setName(e.target.value)}/>
            <button className="team-settings-save">Сохранить</button>
          </div>
        </div>
        <div className="team-settings-row">
          <label className="team-settings-label">Ссылка-приглашение</label>
          <div className="team-settings-input-row">
            <input className="team-settings-input" readOnly value={`https://uianalyzer.ru/team/${team.id}/join`}/>
            <button className="team-settings-save" onClick={handleCopyLink}>🔗 Копировать</button>
          </div>
        </div>
      </div>

      {/* Подписка */}
      <div className="team-settings-section">
        <h3 className="team-section-title">Подписка и токены</h3>
        <div className="team-sub-row">
          <div>
            <p className="team-sub-type">Командный тариф</p>
            <p className="team-sub-expires">Действует до {team.subscription.expiresAt}</p>
          </div>
          <span className="team-sub-badge">Активна</span>
        </div>
        <div className="team-sub-row">
          <div>
            <p className="team-sub-type">Пул токенов</p>
            <p className="team-sub-expires">Остаток: {tokenPool} / {MOCK_TEAM.maxTokens}</p>
          </div>
          <button className="team-sub-btn" onClick={onGoSubscription}>Пополнить</button>
        </div>
        <button className="team-renew-btn" onClick={onGoSubscription}>Продлить подписку</button>
      </div>

      {/* Опасная зона */}
      <div className="team-settings-section team-settings-section--danger">
        <h3 className="team-section-title team-section-title--danger">Опасная зона</h3>
        <div className="team-danger-row">
          <div>
            <p className="team-danger-label">Удалить команду</p>
            <p className="team-section-desc">Все анализы и данные команды будут удалены безвозвратно.</p>
          </div>
          <button className="team-delete-btn" onClick={() => setDelete(true)}>Удалить команду</button>
        </div>
      </div>

      {/* Подтверждение удаления */}
      {showDelete && (
        <div className="team-modal-overlay" onClick={() => setDelete(false)}>
          <div className="team-modal" onClick={e => e.stopPropagation()}>
            <p className="team-modal__title">Удалить команду «{team.name}»?</p>
            <p className="team-modal__desc">Введите название команды для подтверждения:</p>
            <input
              className="team-settings-input"
              placeholder={team.name}
              value={deleteInput}
              onChange={e => setDInput(e.target.value)}
              style={{ marginBottom: 12 }}
            />
            <div className="team-modal__actions">
              <button className="team-modal__cancel" onClick={() => setDelete(false)}>Отмена</button>
              <button
                className="team-modal__confirm"
                style={{ opacity: deleteInput === team.name ? 1 : 0.4 }}
                disabled={deleteInput !== team.name}
                onClick={() => { setDelete(false); onDelete(); }}
              >
                Да, удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Главный компонент ─────────────────────────────────────────────────────────

const TABS = [
  { id: 'analysis', label: '▶ Анализ' },
  { id: 'board',    label: '⊞ Доска отчётов' },
  { id: 'members',  label: '👥 Участники' },
  { id: 'settings', label: '⚙ Настройки' },
];

export default function TeamPage({ onBack, onGoSubscription }) {
  const [activeTab, setActiveTab] = useState('analysis');
  const [tokenPool, setTokenPool] = useState(MOCK_TEAM.tokenPool);
  const [deleted, setDeleted]     = useState(false);

  if (deleted) {
    return (
      <div className="team-deleted">
        <p className="team-deleted__icon">🗑</p>
        <p className="team-deleted__title">Команда удалена</p>
        <button className="team-deleted__back" onClick={onBack}>← Вернуться в чат</button>
      </div>
    );
  }

  return (
    <div className="team-page">

      {/* Шапка */}
      <header className="team-header">
        <div className="team-header__left">
          <button className="team-back-btn" onClick={onBack}>← Назад</button>
          <div>
            <h1 className="team-header__name">{MOCK_TEAM.name}</h1>
            <p className="team-header__meta">{MOCK_MEMBERS.length} участника · {tokenPool} токенов</p>
          </div>
        </div>
        <div className="team-header__right">
          <span className="team-header__sub">Командный тариф</span>
          <span className="team-header__sub-date">до {MOCK_TEAM.subscription.expiresAt}</span>
        </div>
      </header>

      {/* Навигация */}
      <nav className="team-nav">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`team-nav-tab ${activeTab === t.id ? 'team-nav-tab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Контент */}
      <div className="team-body">
        {activeTab === 'analysis' && (
          <AnalysisTab
            tokenPool={tokenPool}
            onSpendToken={() => setTokenPool(p => Math.max(0, p - 100))}
          />
        )}
        {activeTab === 'board'    && <BoardTab/>}
        {activeTab === 'members'  && <MembersTab/>}
        {activeTab === 'settings' && (
          <SettingsTab
            team={MOCK_TEAM}
            tokenPool={tokenPool}
            onGoSubscription={onGoSubscription}
            onDelete={() => setDeleted(true)}
          />
        )}
      </div>

      <SupportButton/>
    </div>
  );
}
