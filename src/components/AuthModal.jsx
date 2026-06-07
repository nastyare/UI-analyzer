import React, { useState } from 'react';

export default function AuthModal({ onClose, onAuth }) {
  const [mode, setMode] = useState('login');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!login.trim() || !password.trim()) { setError('Заполните все поля'); return; }
    if (mode === 'register' && password !== confirm) { setError('Пароли не совпадают'); return; }
    setError('');
    onAuth({ login, mode });
  };

  return (
    <div className="auth-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="auth-card">
        {mode === 'register' && (
          <button className="auth-back" onClick={() => setMode('login')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
        <div className="auth-field">
          <label className="auth-field__label">Логин</label>
          <input className="auth-field__input" type="text" placeholder="почта / номер телефона" value={login} onChange={e=>setLogin(e.target.value)} autoFocus/>
        </div>
        <div className="auth-field">
          <label className="auth-field__label">Пароль</label>
          <input className="auth-field__input" type="password" placeholder="пароль" value={password} onChange={e=>setPassword(e.target.value)}/>
        </div>
        {mode === 'register' && <>
          <div className="auth-field">
            <label className="auth-field__label">Пароль</label>
            <input className="auth-field__input" type="password" placeholder="подтвердите пароль" value={confirm} onChange={e=>setConfirm(e.target.value)}/>
          </div>
          <div className="auth-field">
            <label className="auth-field__label">Код</label>
            <div className="auth-code-row">
              <input className="auth-field__input auth-field__input--code" type="text" placeholder="введите код" value={code} onChange={e=>setCode(e.target.value)}/>
              <button className="auth-send-code">Отправить код</button>
            </div>
          </div>
        </>}
        {mode === 'login' && <button className="auth-forgot">Забыли пароль?</button>}
        {error && <p className="auth-error">{error}</p>}
        <p className="auth-terms">Регистрируясь, вы соглашаетесь с <a href="#terms">Условиями использования</a> и <a href="#privacy">Политикой конфиденциальности</a>.</p>
        <button className="auth-btn auth-btn--primary" onClick={handleSubmit}>{mode === 'login' ? 'Войти' : 'Зарегистрироваться'}</button>
        {mode === 'login' && <>
          <div className="auth-divider"><span>или</span></div>
          <button className="auth-btn auth-btn--outline" onClick={() => setMode('register')}>Зарегистрироваться</button>
          <button className="auth-btn auth-btn--google" onClick={() => onAuth({ login: 'yandex', mode: 'yandex' })}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <rect width="24" height="24" rx="4" fill="#FC3F1D"/>
              <path d="M13.544 19H11.37V8.37H10.4c-1.755 0-2.677.878-2.677 2.185 0 1.48.643 2.172 1.962 3.076l1.098.742L8.54 19H6.22l2.02-4.184C6.83 13.69 5.9 12.46 5.9 10.44c0-2.695 1.863-4.44 4.5-4.44h3.144V19z" fill="#fff"/>
            </svg>
            Войти через Яндекс
          </button>
        </>}
        {mode === 'register' && <button className="auth-switch-link" onClick={() => setMode('login')}>Войти</button>}
      </div>
    </div>
  );
}
