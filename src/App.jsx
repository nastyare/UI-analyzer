import React, { useState, useCallback } from 'react';
import Sidebar          from './components/Sidebar';
import FeatureCards     from './components/FeatureCards';
import ChatMessage      from './components/ChatMessage';
import ChatInput        from './components/ChatInput';
import AccountPage      from './components/AccountPage';
import AuthModal        from './components/AuthModal';
import SupportButton    from './components/SupportButton';
import SubscriptionPage from './components/SubscriptionPage';
import AdminPanel       from './components/AdminPanel';
import TeamPage        from './components/TeamPage';
import { useChat }      from './hooks/useChat';
import './App.css';

const TOKENS_PER_ANALYSIS = 100;
const INITIAL_TOKENS = 200;

function SubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" strokeLinejoin="round"/>
    </svg>
  );
}

function TeamIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
      <circle cx="9" cy="7" r="3"/>
      <circle cx="17" cy="9" r="2.5"/>
      <path d="M2 20c0-3.31 3.13-6 7-6s7 2.69 7 6"/>
      <path d="M17 14c1.93.5 3 2 3 4"/>
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
      <rect x="3" y="3" width="8" height="8" rx="2"/>
      <rect x="13" y="3" width="8" height="8" rx="2"/>
      <rect x="3" y="13" width="8" height="8" rx="2"/>
      <path d="M17 13v8M13 17h8"/>
    </svg>
  );
}

export default function App() {
  const [page,            setPage]            = useState('chat'); // 'chat'|'account'|'subscription'|'admin'|'team'
  const [authUser,        setAuthUser]        = useState(null);
  const [showAuth,        setShowAuth]        = useState(false);
  const [showSubTooltip,  setShowSubTooltip]  = useState(false);
  const [tokens,          setTokens]          = useState(INITIAL_TOKENS);
  const [sessions,        setSessions]        = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);

  const { messages, isLoading, sendMessage, clearHistory, bottomRef, setMessages } = useChat();

  const handleProfileClick = () => { if (authUser) setPage('account'); else setShowAuth(true); };
  const handleAuth = ({ login }) => { setAuthUser({ name: login }); setShowAuth(false); /* остаёмся на текущей странице — если пришли с подписки, вернёмся туда */ if (page !== 'subscription') setPage('account'); };
  const handleNewChat = useCallback(() => { clearHistory(); setActiveSessionId(null); }, [clearHistory]);

  const handleSelectSession = useCallback((id) => {
    const s = sessions.find(s => s.id === id);
    if (!s) return;
    setMessages(s.messages);
    setActiveSessionId(id);
  }, [sessions, setMessages]);

  const handleBuyPlan = (plan) => {
    if (plan.tokens) setTokens(prev => prev + plan.tokens);
  };

  const handleSend = useCallback((text, file) => {
    if (tokens <= 0) return;
    if (messages.length === 0) {
      const label = file ? `Скриншот: ${file.name}` : text;
      const ns = {
        id: Date.now(),
        title: label.slice(0, 42) + (label.length > 42 ? '…' : ''),
        date: new Date().toLocaleDateString('ru-RU', { day:'numeric', month:'short' }),
        messages: [],
      };
      setSessions(prev => [ns, ...prev]);
      setActiveSessionId(ns.id);
    }
    const fullText = file
      ? (text ? `${text}\n[Скриншот: ${file.name}]` : `[Скриншот: ${file.name}]`)
      : text;
    setTokens(prev => Math.max(0, prev - TOKENS_PER_ANALYSIS));
    sendMessage(fullText);
  }, [tokens, messages.length, sendMessage]);

  React.useEffect(() => {
    if (!activeSessionId) return;
    setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages } : s));
  }, [messages, activeSessionId]);

  if (page === 'subscription') {
    return (
      <div className="app-sub-page">
        <SubscriptionPage
          onBack={() => setPage('chat')}
          onBuy={handleBuyPlan}
          isAuthed={!!authUser}
          onNeedAuth={() => setShowAuth(true)}
        />
        <SupportButton/>
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} onAuth={handleAuth}/>}
      </div>
    );
  }

  if (page === 'team') {
    return (
      <TeamPage
        onBack={() => setPage('chat')}
        onGoSubscription={() => setPage('subscription')}
      />
    );
  }

  if (page === 'account') {
    return (
      <AccountPage
        onBack={() => setPage('chat')}
        userName={authUser?.name}
        tokens={tokens}
        onGoSubscription={() => setPage('subscription')}
      />
    );
  }

  if (page === 'admin') {
    return <AdminPanel onBack={() => setPage('chat')}/>;
  }

  const isEmpty = messages.length === 0;
  const displayName = authUser ? authUser.name.split('@')[0] : 'Гость';

  return (
    <div className="app">
      <Sidebar sessions={sessions} activeId={activeSessionId} onNew={handleNewChat} onSelect={handleSelectSession}/>

      <main className="main">
        {/* Топбар: подписка + профиль + admin */}
        <div className="main__topbar">
          {/* Кнопка подписки */}
          <div className="topbar-sub-wrap">
            <button className="topbar-btn topbar-btn--sub" aria-label="Подписка" onClick={() => setShowSubTooltip(v => !v)}>
              <SubIcon/>
            </button>
            {showSubTooltip && (
              <div className="sub-tooltip">
                <button className="sub-tooltip__close" onClick={() => setShowSubTooltip(false)}>✕</button>
                <p className="sub-tooltip__title">PRO-подписка</p>
                <div className="sub-tooltip__row">
                  <span className="sub-tooltip__label">Токены</span>
                  <span className="sub-tooltip__val">{tokens}</span>
                </div>
                <div className="sub-tooltip__row sub-tooltip__row--active">
                  <span className="sub-tooltip__label">Подписка</span>
                  <span className="sub-tooltip__badge">до 27.09.2026</span>
                </div>
                <button className="sub-tooltip__btn" onClick={() => { setShowSubTooltip(false); setPage('subscription'); }}>
                  Управление →
                </button>
              </div>
            )}
          </div>

          {/* Кнопка профиля */}
          <button className="topbar-btn topbar-btn--active" aria-label="Профиль" onClick={handleProfileClick}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="8" r="4"/>
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
            </svg>
          </button>

          {/* Кнопка командного пространства */}
          <button className="topbar-btn topbar-btn--team" aria-label="Команда" onClick={() => setPage('team')} title="Командное пространство">
            <TeamIcon/>
          </button>

          {/* Кнопка административной панели */}
          <button className="topbar-btn topbar-btn--admin" aria-label="Административная панель" onClick={() => setPage('admin')} title="Административная панель">
            <AdminIcon/>
          </button>
        </div>

        {isEmpty ? (
          <div className="welcome">
            <p className="welcome__greeting">Привет, <span className="welcome__name">{displayName}</span></p>
            <h1 className="welcome__title">Как выглядит ваш дизайн?</h1>
            <FeatureCards onPrompt={(p) => handleSend(p, null)}/>
          </div>
        ) : (
          <div className="chat-history">
            {messages.map(msg => <ChatMessage key={msg.id} message={msg}/>)}
            <div ref={bottomRef}/>
          </div>
        )}

        <div className="input-area">
          <ChatInput onSend={handleSend} disabled={isLoading} tokens={tokens} onBuyTokens={() => setPage('subscription')}/>
        </div>

        <SupportButton/>
      </main>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onAuth={handleAuth}/>}
    </div>
  );
}
