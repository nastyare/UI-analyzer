import React, { useState } from 'react';
import SupportButton from './SupportButton';

const NAV_ITEMS = [
  { id: 'subscription', icon: '◈', label: 'Управление подпиской' },
  { id: 'settings',     icon: '⚙', label: 'Настройки' },
];

function SubscriptionPanel({ tokens, onGoSubscription }) {
  const hasSubscription = true;
  return (
    <div className="account-section">
      <h2 className="account-section-title">Управление подпиской</h2>
      <div className="sub-row">
        <div className="sub-row__label"><p className="account-row-title">Наличие токенов</p><p className="account-row-desc">Используются для запуска анализа</p></div>
        <div className="sub-tokens"><span className="sub-tokens__count">{tokens}</span><span className="sub-tokens__unit">токенов</span></div>
      </div>
      <div className={`sub-row sub-plan ${hasSubscription?'sub-plan--active':''}`}>
        <div className="sub-row__label"><p className="account-row-title">Подписка</p><p className="account-row-desc">{hasSubscription?'PRO-план активен':'Нет активной подписки'}</p></div>
        {hasSubscription && <span className="sub-plan__badge">действие закончится 27.09.2026</span>}
      </div>
      <button className="account-btn account-btn--primary sub-cta" onClick={onGoSubscription}>Продлить подписку</button>
      <button className="account-btn sub-cancel">Отменить подписку</button>
    </div>
  );
}

function SettingsPanel({ onDeleteRequest, onEmailModal, onPassModal, twoStep, setTwoStep }) {
  return (
    <>
      <div className="account-section account-name-row">
        <div className="account-field"><label className="account-label">Имя</label><input className="account-input" placeholder="Введите имя"/></div>
        <div className="account-field"><label className="account-label">Фамилия</label><input className="account-input" placeholder="Введите фамилию"/></div>
      </div>
      <div className="account-section">
        <h2 className="account-section-title">Безопасность аккаунта</h2>
        <div className="account-security-row account-security-row--field">
          <div className="account-field account-field--grow"><label className="account-label">Email</label><input className="account-input" placeholder="ваш@email.com" type="email" readOnly/></div>
          <button className="account-btn account-btn--primary account-btn--aligned" onClick={onEmailModal}>Изменить email</button>
        </div>
        <div className="account-security-row account-security-row--field">
          <div className="account-field account-field--grow"><label className="account-label">Пароль</label><input className="account-input" value="as***********e" readOnly/></div>
          <button className="account-btn account-btn--primary account-btn--aligned" onClick={onPassModal}>Изменить пароль</button>
        </div>
        <div className="account-security-row account-security-row--between">
          <div><p className="account-row-title">Двухфакторная аутентификация</p><p className="account-row-desc">Дополнительный уровень защиты при входе</p></div>
          <button className={`account-toggle ${twoStep?'account-toggle--on':''}`} onClick={() => setTwoStep(v=>!v)}><span className="account-toggle__thumb"/></button>
        </div>
        <div className="account-security-row account-security-row--between">
          <div><p className="account-row-title">Выйти со всех устройств</p><p className="account-row-desc">Завершить все активные сессии</p></div>
          <button className="account-btn account-btn--primary account-btn--fixed">Выйти</button>
        </div>
        <div className="account-security-row account-security-row--between">
          <div><p className="account-row-title">Удалить аккаунт</p><p className="account-row-desc">Безвозвратно удалить аккаунт</p></div>
          <button className="account-btn account-btn--delete account-btn--fixed" onClick={onDeleteRequest}>Удалить</button>
        </div>
      </div>
    </>
  );
}

export default function AccountPage({ onBack, userName, tokens = 0, onGoSubscription }) {
  const [activeNav, setActiveNav] = useState('settings');
  const [twoStep, setTwoStep] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);

  return (
    <div className="account-page">
      <aside className="account-sidebar">
        <div className="account-sidebar__profile">
          <div className="account-sidebar__avatar">
            <svg viewBox="0 0 40 40" fill="none" width="40" height="40">
              <circle cx="20" cy="14" r="8" stroke="#888" strokeWidth="1.5"/>
              <path d="M4 38c0-8.84 7.16-16 16-16s16 7.16 16 16" stroke="#888" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="30" cy="30" r="8" fill="#fff" stroke="#ccc" strokeWidth="1"/>
              <path d="M27.5 32.5l4-4 1 1-4 4-1.5.5.5-1.5z" fill="#555"/>
            </svg>
          </div>
          <span className="account-sidebar__name">{userName || 'Пользователь'}</span>
        </div>
        <nav className="account-sidebar__nav">
          {NAV_ITEMS.map(item => (
            <button key={item.id} className={`account-nav-item ${activeNav===item.id?'account-nav-item--active':''}`} onClick={() => setActiveNav(item.id)}>
              <span className="account-nav-item__icon">{item.icon}</span>
              <span className="account-nav-item__label">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="account-sidebar__footer">
          <button className="account-sidebar__link">Поддержка</button>
          <button className="account-sidebar__link">Обратная связь</button>
        </div>
      </aside>
      <main className="account-main">
        <button className="account-back-btn" onClick={onBack}>← Назад в чат</button>
        {activeNav === 'subscription' && <SubscriptionPanel tokens={tokens} onGoSubscription={onGoSubscription}/>}
        {activeNav === 'settings' && <SettingsPanel twoStep={twoStep} setTwoStep={setTwoStep} onDeleteRequest={() => setShowDeleteConfirm(true)} onEmailModal={() => setShowEmailModal(true)} onPassModal={() => setShowPassModal(true)}/>}
      </main>
      <SupportButton/>
      {showEmailModal && <div className="account-modal-overlay" onClick={()=>setShowEmailModal(false)}><div className="account-modal" onClick={e=>e.stopPropagation()}><h3 className="account-modal__title">Изменить Email</h3><input className="account-input" type="email" placeholder="Новый email" autoFocus/><div className="account-modal__actions"><button className="account-btn account-btn--ghost" onClick={()=>setShowEmailModal(false)}>Отмена</button><button className="account-btn account-btn--primary" onClick={()=>setShowEmailModal(false)}>Сохранить</button></div></div></div>}
      {showPassModal && <div className="account-modal-overlay" onClick={()=>setShowPassModal(false)}><div className="account-modal" onClick={e=>e.stopPropagation()}><h3 className="account-modal__title">Изменить пароль</h3><input className="account-input" type="password" placeholder="Текущий пароль" style={{marginBottom:10}}/><input className="account-input" type="password" placeholder="Новый пароль"/><div className="account-modal__actions"><button className="account-btn account-btn--ghost" onClick={()=>setShowPassModal(false)}>Отмена</button><button className="account-btn account-btn--primary" onClick={()=>setShowPassModal(false)}>Сохранить</button></div></div></div>}
      {showDeleteConfirm && <div className="account-modal-overlay" onClick={()=>setShowDeleteConfirm(false)}><div className="account-modal" onClick={e=>e.stopPropagation()}><h3 className="account-modal__title">Удалить аккаунт?</h3><p className="account-row-desc" style={{marginBottom:20}}>Это действие необратимо.</p><div className="account-modal__actions"><button className="account-btn account-btn--ghost" onClick={()=>setShowDeleteConfirm(false)}>Отмена</button><button className="account-btn account-btn--danger" onClick={()=>setShowDeleteConfirm(false)}>Да, удалить</button></div></div></div>}
    </div>
  );
}
