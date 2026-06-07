import React, { useState } from 'react';
import SupportButton from './SupportButton';

// ── Моковые данные ────────────────────────────────────────────────────────────

const MOCK_USERS = [
  { id:'u1', login:'anna@mail.ru',   role:'customer', tokens:150, status:'active',  analyses:12, createdAt:'12 янв 2025' },
  { id:'u2', login:'ivan@yandex.ru', role:'customer', tokens:0,   status:'active',  analyses:3,  createdAt:'4 фев 2025' },
  { id:'u3', login:'design_pro',     role:'customer', tokens:400, status:'blocked', analyses:28, createdAt:'19 мар 2025' },
  { id:'u4', login:'team_alpha',     role:'customer', tokens:800, status:'active',  analyses:67, createdAt:'1 апр 2025' },
  { id:'u5', login:'newuser2025',    role:'customer', tokens:200, status:'active',  analyses:1,  createdAt:'10 май 2025' },
];

const MOCK_ANALYSES = [
  { id:'a1', url:'https://example.com',    user:'anna@mail.ru',   status:'completed', violations:7,  date:'15 май 2025 14:32' },
  { id:'a2', url:'https://figma.com/proto/xyz', user:'ivan@yandex.ru', status:'failed',    violations:0,  date:'15 май 2025 13:11' },
  { id:'a3', url:'https://myshop.ru',      user:'design_pro',     status:'completed', violations:12, date:'14 май 2025 18:44' },
  { id:'a4', url:'https://startup.io',     user:'team_alpha',     status:'completed', violations:3,  date:'14 май 2025 09:20' },
  { id:'a5', url:'https://portfolio.dev',  user:'anna@mail.ru',   status:'processing',violations:0,  date:'15 май 2025 15:00' },
];

const MOCK_TICKETS = [
  { id:'t1', user:'ivan@yandex.ru', topic:'Финансовые вопросы', message:'Оплата прошла, токены не начислились', status:'open',   date:'15 май 2025' },
  { id:'t2', user:'design_pro',     topic:'Сообщить об ошибке', message:'Анализ завис на 5 минут и упал',        status:'closed', date:'13 май 2025' },
  { id:'t3', user:'anna@mail.ru',   topic:'Вопрос по продукту', message:'Как загрузить Figma-файл напрямую?',   status:'open',   date:'14 май 2025' },
];

const STATS = {
  totalUsers:    847,
  activeToday:   34,
  totalAnalyses: 12403,
  analysesToday: 89,
  openTickets:   7,
  revenue:       '184 200 ₽',
};

// ── Вспомогательные компоненты ────────────────────────────────────────────────

function StatCard({ label, value, accent }) {
  return (
    <div className="admin-stat-card">
      <span className="admin-stat-card__value" style={accent?{color:'#2646c8'}:{}}>{value}</span>
      <span className="admin-stat-card__label">{label}</span>
    </div>
  );
}

function Badge({ status }) {
  const map = {
    active:     { label:'Активен',    cls:'badge--green' },
    blocked:    { label:'Заблокирован', cls:'badge--red' },
    completed:  { label:'Завершён',   cls:'badge--green' },
    failed:     { label:'Ошибка',     cls:'badge--red' },
    processing: { label:'В процессе', cls:'badge--yellow' },
    open:       { label:'Открыт',     cls:'badge--yellow' },
    closed:     { label:'Закрыт',     cls:'badge--green' },
  };
  const b = map[status] || { label: status, cls: 'badge--gray' };
  return <span className={`admin-badge ${b.cls}`}>{b.label}</span>;
}

// ── Вкладки ───────────────────────────────────────────────────────────────────

function OverviewTab() {
  return (
    <div className="admin-tab-content">
      <div className="admin-stats-grid">
        <StatCard label="Всего пользователей" value={STATS.totalUsers}/>
        <StatCard label="Активны сегодня" value={STATS.activeToday} accent/>
        <StatCard label="Всего анализов" value={STATS.totalAnalyses}/>
        <StatCard label="Анализов сегодня" value={STATS.analysesToday} accent/>
        <StatCard label="Открытых тикетов" value={STATS.openTickets}/>
        <StatCard label="Выручка за месяц" value={STATS.revenue} accent/>
      </div>
      <div className="admin-section">
        <h3 className="admin-section-title">Последние анализы</h3>
        <table className="admin-table">
          <thead><tr><th>URL</th><th>Пользователь</th><th>Статус</th><th>Нарушений</th><th>Дата</th></tr></thead>
          <tbody>
            {MOCK_ANALYSES.map(a => (
              <tr key={a.id}>
                <td className="admin-table__url">{a.url}</td>
                <td>{a.user}</td>
                <td><Badge status={a.status}/></td>
                <td>{a.violations || '—'}</td>
                <td className="admin-table__date">{a.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState('');
  const filtered = users.filter(u => u.login.includes(search));

  const toggleBlock = id => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status==='active'?'blocked':'active' } : u));
  };

  return (
    <div className="admin-tab-content">
      <div className="admin-toolbar">
        <input className="admin-search" placeholder="🔍 Поиск по логину…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <span className="admin-toolbar__count">{filtered.length} пользователей</span>
      </div>
      <table className="admin-table">
        <thead><tr><th>Логин</th><th>Роль</th><th>Токены</th><th>Анализов</th><th>Дата регистрации</th><th>Статус</th><th>Действия</th></tr></thead>
        <tbody>
          {filtered.map(u => (
            <tr key={u.id}>
              <td>{u.login}</td>
              <td>{u.role}</td>
              <td><strong>{u.tokens}</strong></td>
              <td>{u.analyses}</td>
              <td className="admin-table__date">{u.createdAt}</td>
              <td><Badge status={u.status}/></td>
              <td>
                <button className={`admin-action-btn ${u.status==='active'?'admin-action-btn--danger':'admin-action-btn--primary'}`} onClick={()=>toggleBlock(u.id)}>
                  {u.status==='active'?'Блокировать':'Разблокировать'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AnalysesTab() {
  const [filter, setFilter] = useState('all');
  const filtered = MOCK_ANALYSES.filter(a => filter === 'all' || a.status === filter);
  return (
    <div className="admin-tab-content">
      <div className="admin-toolbar">
        <div className="admin-filter-group">
          {['all','completed','failed','processing'].map(f => (
            <button key={f} className={`admin-filter-btn ${filter===f?'admin-filter-btn--active':''}`} onClick={()=>setFilter(f)}>
              {f==='all'?'Все':f==='completed'?'Завершённые':f==='failed'?'Ошибки':'В процессе'}
            </button>
          ))}
        </div>
      </div>
      <table className="admin-table">
        <thead><tr><th>URL</th><th>Пользователь</th><th>Статус</th><th>Нарушений</th><th>Дата</th></tr></thead>
        <tbody>
          {filtered.map(a => (
            <tr key={a.id}>
              <td className="admin-table__url">{a.url}</td>
              <td>{a.user}</td>
              <td><Badge status={a.status}/></td>
              <td>{a.violations || '—'}</td>
              <td className="admin-table__date">{a.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TicketsTab() {
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const close = id => setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'closed' } : t));
  return (
    <div className="admin-tab-content">
      <div className="admin-toolbar">
        <span className="admin-toolbar__count">{tickets.filter(t=>t.status==='open').length} открытых обращений</span>
      </div>
      <div className="admin-tickets">
        {tickets.map(t => (
          <div key={t.id} className={`admin-ticket ${t.status==='closed'?'admin-ticket--closed':''}`}>
            <div className="admin-ticket__head">
              <span className="admin-ticket__user">{t.user}</span>
              <span className="admin-ticket__topic">{t.topic}</span>
              <Badge status={t.status}/>
              <span className="admin-ticket__date">{t.date}</span>
            </div>
            <p className="admin-ticket__msg">{t.message}</p>
            {t.status === 'open' && (
              <button className="admin-action-btn admin-action-btn--primary" onClick={() => close(t.id)}>Закрыть тикет</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsAdminTab() {
  return (
    <div className="admin-tab-content">
      <div className="admin-section">
        <h3 className="admin-section-title">Тарифы и лимиты</h3>
        <p className="admin-section-desc">Управление токенами, стартовыми бонусами и ограничениями для пользователей платформы.</p>
        <div className="admin-settings-grid">
          {[
            { label:'Стартовые токены для новых пользователей', val:'200', hint:'Начисляются при регистрации' },
            { label:'Токенов за 1 анализ',                      val:'100', hint:'Списывается с баланса при запуске' },
            { label:'Лимит анализов для гостя (в сутки)',        val:'1',   hint:'Без регистрации' },
            { label:'Максимум участников в команде',             val:'5',   hint:'Для командного тарифа' },
          ].map((r,i) => (
            <div key={i} className="admin-setting-row">
              <div>
                <label className="admin-setting-label">{r.label}</label>
                <span className="admin-setting-hint">{r.hint}</span>
              </div>
              <div className="admin-setting-input-wrap">
                <input className="admin-setting-input" type="number" defaultValue={r.val}/>
              </div>
            </div>
          ))}
        </div>
        <button className="account-btn account-btn--primary" style={{marginTop:20,width:'auto',padding:'10px 28px'}}>Сохранить</button>
      </div>

      <div className="admin-section" style={{marginTop:8}}>
        <h3 className="admin-section-title">Управление тарифными планами</h3>
        <p className="admin-section-desc">Цены на токены и подписки, отображаемые пользователям на странице оплаты.</p>
        <div className="admin-settings-grid">
          {[
            { label:'Пакет 2 анализа (₽)',   val:'299' },
            { label:'Пакет 4 анализа (₽)',   val:'510' },
            { label:'Пакет 6 анализов (₽)',  val:'720' },
            { label:'Месячная подписка (₽)', val:'1200' },
            { label:'Годовая подписка (₽)',  val:'12000' },
            { label:'Командный тариф (₽)',   val:'4800' },
          ].map((r,i) => (
            <div key={i} className="admin-setting-row">
              <label className="admin-setting-label">{r.label}</label>
              <div className="admin-setting-input-wrap">
                <input className="admin-setting-input" type="number" defaultValue={r.val}/>
                <span className="admin-setting-unit">₽</span>
              </div>
            </div>
          ))}
        </div>
        <button className="account-btn account-btn--primary" style={{marginTop:20,width:'auto',padding:'10px 28px'}}>Сохранить цены</button>
      </div>
    </div>
  );
}

// ── Главный компонент ─────────────────────────────────────────────────────────

const TABS = [
  { id:'overview',  label:'Обзор' },
  { id:'users',     label:'Пользователи' },
  { id:'analyses',  label:'Анализы' },
  { id:'tickets',   label:'Обращения' },
  { id:'settings',  label:'Настройки' },
];

export default function AdminPanel({ onBack }) {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="admin-page">
      {/* Шапка */}
      <header className="admin-header">
        <div className="admin-header__left">
          <button className="account-back-btn" onClick={onBack}>← Выйти из панели</button>
          <h1 className="admin-header__title">Административная панель</h1>
        </div>
        <span className="admin-header__badge">Admin</span>
      </header>

      {/* Навигация вкладок */}
      <nav className="admin-nav">
        {TABS.map(t => (
          <button key={t.id} className={`admin-nav-tab ${activeTab===t.id?'admin-nav-tab--active':''}`} onClick={()=>setActiveTab(t.id)}>
            {t.label}
            {t.id==='tickets' && <span className="admin-nav-tab__badge">2</span>}
          </button>
        ))}
      </nav>

      {/* Контент */}
      <div className="admin-body">
        {activeTab === 'overview'  && <OverviewTab/>}
        {activeTab === 'users'     && <UsersTab/>}
        {activeTab === 'analyses'  && <AnalysesTab/>}
        {activeTab === 'tickets'   && <TicketsTab/>}
        {activeTab === 'settings'  && <SettingsAdminTab/>}
      </div>

      <SupportButton/>
    </div>
  );
}
